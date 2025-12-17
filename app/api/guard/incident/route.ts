import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/middleware';

export async function POST(req: NextRequest) {
    try {
        const authResult = await verifyAuth(req);
        if (!authResult.success || !authResult.user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { user } = authResult;
        const body = await req.json();
        const { severity, note, eventId } = body;

        if (!severity || !note) {
            return NextResponse.json(
                { message: 'Severity and note are required' },
                { status: 400 }
            );
        }

        const incident = await prisma.incident.create({
            data: {
                estateId: user.estateId,
                severity,
                note,
                createdByUserId: user.userId,
                eventId: eventId || null,
            },
        });

        return NextResponse.json({ incident });
    } catch (error: any) {
        console.error('Error creating incident:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
