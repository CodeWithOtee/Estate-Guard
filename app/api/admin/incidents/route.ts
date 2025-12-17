import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/middleware';

export async function GET(req: NextRequest) {
    try {
        const authResult = await verifyAuth(req);
        if (!authResult.success || !authResult.user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { user } = authResult;

        // Only admins can view all incidents
        if (user.role !== 'admin') {
            return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
        }

        console.log(`Fetching incidents for admin ${user.email} (Estate: ${user.estateId})`);

        console.log(`[API] Querying incidents for estateId: "${user.estateId}"`);

        const incidents = await prisma.incident.findMany({
            where: {
                estateId: user.estateId,
            },
            include: {
                createdBy: {
                    select: {
                        name: true,
                        role: true,
                    },
                },
                event: {
                    select: {
                        gateName: true,
                        eventType: true,
                        home: {
                            select: {
                                houseNo: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        console.log(`[API] Found ${incidents.length} incidents`);

        return NextResponse.json({ incidents });
    } catch (error: any) {
        console.error('Error fetching incidents:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
