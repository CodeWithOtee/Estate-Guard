import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { isPassActive, isPassExpired } from '@/lib/utils';

const scanSchema = z.object({
    code: z.string().min(1),
});

export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const validation = scanSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { code } = validation.data;

        // Find pass by QR code
        const pass = await prisma.pass.findUnique({
            where: { code },
            include: {
                home: {
                    select: {
                        houseNo: true,
                        id: true,
                    },
                },
            },
        });

        if (!pass) {
            return NextResponse.json(
                { valid: false, message: 'Invalid QR code' },
                { status: 404 }
            );
        }

        // Check estate scope
        if (pass.estateId !== req.user.estateId) {
            return NextResponse.json(
                { valid: false, message: 'Pass belongs to another estate' },
                { status: 403 }
            );
        }

        // Check status
        if (pass.status === 'revoked') {
            return NextResponse.json({
                valid: false,
                status: 'revoked',
                message: 'Pass has been revoked',
                visitor: JSON.parse(pass.payloadJson),
                home: pass.home,
            });
        }

        if (pass.status === 'expired' || isPassExpired(pass.validTo)) {
            return NextResponse.json({
                valid: false,
                status: 'expired',
                message: 'Pass has expired',
                visitor: JSON.parse(pass.payloadJson),
                home: pass.home,
                validTo: pass.validTo,
            });
        }

        // Check validity window
        if (!isPassActive(pass.validFrom, pass.validTo)) {
            return NextResponse.json({
                valid: false,
                status: 'inactive',
                message: 'Pass is not valid yet',
                visitor: JSON.parse(pass.payloadJson),
                home: pass.home,
                validFrom: pass.validFrom,
            });
        }

        // Check usage limits
        if (pass.usedCount >= pass.maxUses) {
            return NextResponse.json({
                valid: false,
                status: 'exhausted',
                message: 'Pass usage limit reached',
                visitor: JSON.parse(pass.payloadJson),
                home: pass.home,
                usedCount: pass.usedCount,
                maxUses: pass.maxUses,
            });
        }

        // Determine allowed actions
        // If inside the estate (based on last event), allow exit. If outside, allow enter.
        // For MVP, we'll just allow both and let the guard decide.
        // Ideally we'd check the last event for this pass.

        return NextResponse.json({
            valid: true,
            status: 'active',
            passId: pass.id,
            visitor: JSON.parse(pass.payloadJson),
            home: pass.home,
            validUntil: pass.validTo,
            remainingUses: pass.maxUses - pass.usedCount,
            actions: ['enter', 'exit'],
        });

    } catch (error) {
        console.error('Scan QR error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('guard', 'admin'));
