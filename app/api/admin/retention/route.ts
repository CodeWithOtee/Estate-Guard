import { NextRequest, NextResponse } from 'next/server';
import { withAuth, requireRole } from '@/lib/middleware';
import { runDataRetentionJob, getRetentionStats } from '@/lib/retention';

// GET - Get retention statistics
export const GET = withAuth(async (req) => {
    try {
        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const stats = await getRetentionStats(req.user.estateId);

        return NextResponse.json({
            success: true,
            data: stats,
        });
    } catch (error) {
        console.error('Get retention stats error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('admin'));

// POST - Run retention job manually
export const POST = withAuth(async (req) => {
    try {
        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const result = await runDataRetentionJob(req.user.estateId);

        return NextResponse.json({
            success: result.success,
            data: result,
        });
    } catch (error) {
        console.error('Run retention job error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('admin'));
