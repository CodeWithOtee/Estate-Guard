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
                    select: {
                        houseNo: true,
                        id: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({
            residents: residents.map((r: any) => ({
                id: r.id,
                name: r.name,
                email: r.email,
                phone: r.phone,
                home: r.home,
                isActive: r.isActive,
                createdAt: r.createdAt,
            })),
        });
    } catch (error) {
        console.error('Get residents error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('admin'));
