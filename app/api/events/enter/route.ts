import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';

const eventSchema = z.object({
    source: z.enum(['scan', 'manual', 'plate']),
    subjectType: z.enum(['pass', 'plate', 'manual']),
    subjectId: z.string().optional(), // pass ID
    plateText: z.string().optional(),
    homeId: z.string(),
    gateName: z.string().default('Main Gate'),
    timestamp: z.string().datetime().optional(), // Allow client to send timestamp for offline sync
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

        // Start transaction
        const result = await prisma.$transaction(async (tx: any) => {
            // 1. Create Event
            const event = await tx.event.create({
                data: {
                    estateId: req.user!.estateId,
                    gateName,
                    eventType: 'entry',
                    subjectType,
                    subjectId,
                    plateText,
                    guardUserId: req.user!.userId,
                    homeId,
                    source,
                    occurredAt: timestamp ? new Date(timestamp) : new Date(),
                },
            });

            // 2. Update Pass Usage if applicable
            if (subjectType === 'pass' && subjectId) {
                const pass = await tx.pass.findUnique({ where: { id: subjectId } });
                if (pass) {
                    const newUsedCount = pass.usedCount + 1;
                    const updateData: any = { usedCount: newUsedCount };

                    // If single use or max reached, expire it? 
                    // Requirement says "max_uses", usually implies entry count.
                    // We won't auto-expire status here unless strictly required, 
                    // but the scan logic checks usedCount >= maxUses.

                    await tx.pass.update({
                        where: { id: subjectId },
                        data: updateData,
                    });
                }
            }

            return event;
        });

        // 3. Send push notification to resident (async, don't block response)
        if (subjectType === 'pass' && subjectId) {
            // Import push notification function
            const { notifyResidentOfVisitorArrival } = await import('@/lib/push');

            // Get pass details to find resident and visitor info
            const pass = await prisma.pass.findUnique({
                where: { id: subjectId },
                include: {
                    home: {
                        include: {
                            residents: true,
                        },
                    },
                },
            });

            if (pass && pass.home.residents.length > 0) {
                const visitorData = JSON.parse(pass.payloadJson);
                // Notify all residents of the home
                for (const resident of pass.home.residents) {
                    notifyResidentOfVisitorArrival(
                        resident.id,
                        visitorData.name,
                        visitorData.purpose || 'Visit'
                    ).catch(err => console.error('Push notification error:', err));
                }
            }
        }

        return NextResponse.json({
            success: true,
            eventId: result.id,
        });

    } catch (error) {
        console.error('Log entry error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('guard', 'admin'));
