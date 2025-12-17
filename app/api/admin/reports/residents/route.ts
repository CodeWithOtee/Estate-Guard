import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';

export const GET = withAuth(async (req) => {
    try {
        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const residents = await prisma.user.findMany({
            where: {
                estateId: req.user.estateId,
                role: 'resident',
            },
            include: {
                home: {
                    select: { houseNo: true },
                },
            },
        });

        // Get passes for all residents
        const reportData = await Promise.all(
            residents.map(async (resident: any) => {
                const passes = await prisma.pass.findMany({
                    where: {
                        homeId: resident.homeId || '',
                    },
                    select: {
                        status: true,
                        createdAt: true,
                    },
                });

                const totalPasses = passes.length;
                const activePasses = passes.filter((p: any) => p.status === 'active').length;
                const expiredPasses = passes.filter((p: any) => p.status === 'expired').length;
                const revokedPasses = passes.filter((p: any) => p.status === 'revoked').length;
                const lastActivity = passes.length > 0
                    ? new Date(Math.max(...passes.map((p: any) => new Date(p.createdAt).getTime())))
                    : resident.createdAt;

                return {
                    residentName: resident.name,
                    homeNumber: resident.home?.houseNo || 'N/A',
                    totalPasses,
                    activePasses,
                    expiredPasses,
                    revokedPasses,
                    lastActivity,
                };
            })
        );

        return NextResponse.json({
            meta: {
                count: residents.length,
            },
            data: reportData,
        });
    } catch (error) {
        console.error('Get resident activity report error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('admin'));
