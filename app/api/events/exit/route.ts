import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';

const eventSchema = z.object({
    source: z.enum(['scan', 'manual', 'plate']),
    subjectType: z.enum(['pass', 'plate', 'manual']),
    subjectId: z.string().optional(),
    plateText: z.string().optional(),
    homeId: z.string(),
    gateName: z.string().default('Main Gate'),
    timestamp: z.string().datetime().optional(),
});

export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const validation = eventSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { source, subjectType, subjectId, plateText, homeId, gateName, timestamp } = validation.data;

        const event = await prisma.event.create({
            data: {
                estateId: req.user.estateId,
                gateName,
                eventType: 'exit',
                subjectType,
                subjectId,
                plateText,
                guardUserId: req.user.userId,
                homeId,
                source,
                occurredAt: timestamp ? new Date(timestamp) : new Date(),
            },
        });

        return NextResponse.json({
            success: true,
            eventId: event.id,
        });

    } catch (error) {
        console.error('Log exit error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('guard', 'admin'));
