import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { isPassActive, isPassExpired } from '@/lib/utils';

const pinSchema = z.object({
    pin: z.string().length(6),
});

export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const validation = pinSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { pin } = validation.data;

        // Find active passes with this PIN
        // Note: PINs might not be unique globally, but should be unique for active passes ideally.
        // We'll find all matching passes and filter.
        const passes = await prisma.pass.findMany({
            where: {
                pin6: pin,
                estateId: req.user.estateId,
            },
            include: {
                home: {
                    select: {
                        houseNo: true,
                        id: true,
                    },
                },
            },
        });

        if (passes.length === 0) {
            return NextResponse.json(
                { valid: false, message: 'Invalid PIN' },
                { status: 404 }
            );
        }

        // Filter for the most relevant pass (active and valid)
        let validPass = null;
        let errorReason = 'Invalid PIN';
        let errorStatus = 'invalid';

        for (const pass of passes) {
            if (pass.status === 'revoked') {
                errorReason = 'Pass has been revoked';
                errorStatus = 'revoked';
                continue;
            }
            if (pass.status === 'expired' || isPassExpired(pass.validTo)) {
                errorReason = 'Pass has expired';
                errorStatus = 'expired';
                continue;
            }
            if (!isPassActive(pass.validFrom, pass.validTo)) {
                errorReason = 'Pass is not valid yet';
                errorStatus = 'inactive';
                continue;
            }
            if (pass.usedCount >= pass.maxUses) {
                errorReason = 'Pass usage limit reached';
                errorStatus = 'exhausted';
                continue;
            }

            // Found a valid one
            validPass = pass;
            break;
        }

        if (!validPass) {
            // Return the last error found if no valid pass
            return NextResponse.json({
                valid: false,
                status: errorStatus,
                message: errorReason,
            });
        }

        return NextResponse.json({
            valid: true,
            status: 'active',
            passId: validPass.id,
            visitor: JSON.parse(validPass.payloadJson),
            home: validPass.home,
            validUntil: validPass.validTo,
            remainingUses: validPass.maxUses - validPass.usedCount,
            actions: ['enter', 'exit'],
        });

    } catch (error) {
        console.error('Scan PIN error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('guard', 'admin'));
