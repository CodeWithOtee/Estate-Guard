import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { createAuditLog } from '@/lib/auth';

const updatePassSchema = z.object({
    revoke: z.boolean().optional(),
});

// GET /api/passes/[id] - Get pass details
export const GET = withAuth(async (req, { params }: { params: Promise<{ id: string }> }) => {
    try {
        const { id } = await params;

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const pass = await prisma.pass.findUnique({
            where: { id },
            include: {
                home: {
                    select: {
                        houseNo: true,
                    },
                },
            },
        });

        if (!pass) {
            return NextResponse.json({ error: 'Pass not found' }, { status: 404 });
        }

        // Check access rights
        if (req.user.role === 'resident') {
            const user = await prisma.user.findUnique({
                where: { id: req.user.userId },
                select: { homeId: true },
            });

            if (pass.homeId !== user?.homeId) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
            }
        } else if (req.user.estateId !== pass.estateId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        return NextResponse.json({
            id: pass.id,
            type: pass.type,
            code: pass.code,
            pin6: pass.pin6,
            validFrom: pass.validFrom,
            validTo: pass.validTo,
            maxUses: pass.maxUses,
            usedCount: pass.usedCount,
            status: pass.status,
            payload: JSON.parse(pass.payloadJson),
            home: pass.home,
            createdAt: pass.createdAt,
        });
    } catch (error) {
        console.error('Get pass details error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('resident', 'guard', 'admin'));

// PATCH /api/passes/[id] - Update/Revoke pass
export const PATCH = withAuth(async (req, { params }: { params: Promise<{ id: string }> }) => {
    try {
        const { id } = await params;
        const body = await req.json();
        const validation = updatePassSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const pass = await prisma.pass.findUnique({
            where: { id },
        });

        if (!pass) {
            return NextResponse.json({ error: 'Pass not found' }, { status: 404 });
        }

        // Check ownership
        if (req.user.role === 'resident') {
            const user = await prisma.user.findUnique({
                where: { id: req.user.userId },
                select: { homeId: true },
            });

            if (pass.homeId !== user?.homeId) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
            }
        } else if (req.user.estateId !== pass.estateId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Handle revocation
        if (validation.data.revoke) {
            const updatedPass = await prisma.pass.update({
                where: { id },
                data: { status: 'revoked' },
            });

            await createAuditLog(
                req.user.estateId,
                req.user.userId,
                'REVOKE_PASS',
                'pass',
                pass.id,
                { previousStatus: pass.status }
            );

            return NextResponse.json({
                success: true,
                message: 'Pass revoked successfully',
                pass: updatedPass,
            });
        }

        return NextResponse.json({ success: true, message: 'No changes made' });
    } catch (error) {
        console.error('Update pass error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('resident', 'admin'));
