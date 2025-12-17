import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/middleware';

const subscribeSchema = z.object({
    endpoint: z.string().url(),
    keys: z.object({
        p256dh: z.string(),
        auth: z.string(),
    }),
});

export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const validation = subscribeSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { endpoint, keys } = validation.data;

        // Check if subscription already exists
        const existing = await prisma.pushSubscription.findFirst({
            where: {
                userId: req.user.userId,
                endpoint,
            },
        });

        if (existing) {
            return NextResponse.json({
                success: true,
                message: 'Subscription already exists',
            });
        }

        // Create new subscription
        await prisma.pushSubscription.create({
            data: {
                userId: req.user.userId,
                endpoint,
                p256dh: keys.p256dh,
                auth: keys.auth,
            },
        });

        return NextResponse.json({
            success: true,
            message: 'Push subscription created',
        });
    } catch (error) {
        console.error('Push subscribe error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
});
