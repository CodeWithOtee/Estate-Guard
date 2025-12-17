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

        const startDate = from ? new Date(from) : subDays(new Date(), 7);
        const endDate = to ? new Date(to) : new Date();

        const events = await prisma.event.findMany({
            where: {
                estateId: req.user.estateId,
                occurredAt: {
                    gte: startOfDay(startDate),
                    lte: endOfDay(endDate),
                },
            },
            include: {
                home: {
                    select: { houseNo: true },
                },
                guard: {
                    select: { name: true },
                },
            },
            orderBy: {
                occurredAt: 'desc',
            },
        });

        // Transform for CSV/Table
        const reportData = events.map((e: any) => ({
            id: e.id,
            timestamp: e.occurredAt,
            type: e.eventType,
            gate: e.gateName,
            home: e.home.houseNo,
            subject: e.subjectType,
            plate: e.plateText || '-',
            guard: e.guard?.name || 'System',
            source: e.source,
        }));

        return NextResponse.json({
            meta: {
                from: startDate,
                to: endDate,
                count: events.length,
            },
            data: reportData,
        });
    } catch (error) {
        console.error('Get reports error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('admin'));
