import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { startOfDay, endOfDay, subDays } from 'date-fns';

export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const startDate = from ? new Date(from) : subDays(new Date(), 30);
        const endDate = to ? new Date(to) : new Date();

        const passes = await prisma.pass.findMany({
            where: {
                estateId: req.user.estateId,
                createdAt: {
                    gte: startOfDay(startDate),
                    lte: endOfDay(endDate),
                },
            },
            include: {
                home: {
                    select: {
                        houseNo: true,
                        residents: {
                            select: { name: true },
                            take: 1,
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        const reportData = passes.map((pass: any) => ({
            code: pass.code,
            visitorName: pass.visitorName,
            purpose: pass.purpose,
            validFrom: pass.validFrom,
            validTo: pass.validTo,
            status: pass.status,
            homeNumber: pass.home.houseNo,
            residentName: pass.home.residents[0]?.name || 'Unknown',
            vehiclePlate: pass.vehiclePlate,
            createdAt: pass.createdAt,
        }));

        return NextResponse.json({
            meta: {
                from: startDate,
                to: endDate,
                count: passes.length,
            },
            data: reportData,
        });
    } catch (error) {
        console.error('Get pass report error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('admin'));
