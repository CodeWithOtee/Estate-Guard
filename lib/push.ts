import webpush from 'web-push';
import { prisma } from './prisma';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@estate.com';

// Configure web-push
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
        VAPID_SUBJECT,
        VAPID_PUBLIC_KEY,
        VAPID_PRIVATE_KEY
    );
}

export interface PushNotificationPayload {
    title: string;
    body: string;
    icon?: string;
    badge?: string;
    data?: Record<string, unknown>;
}

export async function sendPushNotification(
    userId: string,
    payload: PushNotificationPayload
): Promise<void> {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
        console.warn('⚠️ VAPID keys not configured. Push notifications disabled.');
        return;
    }

    try {
        // Get all push subscriptions for the user
        const subscriptions = await prisma.pushSubscription.findMany({
            where: { userId },
        });

        if (subscriptions.length === 0) {
            console.log(`No push subscriptions found for user ${userId}`);
            return;
        }

        // Send notification to all user's devices
        const promises = subscriptions.map(async (sub) => {
            try {
                const pushSubscription = {
                    endpoint: sub.endpoint,
                    keys: {
                        p256dh: sub.p256dh,
                        auth: sub.auth,
                    },
                };

                await webpush.sendNotification(
                    pushSubscription,
                    JSON.stringify(payload)
                );

                console.log(`✅ Push notification sent to ${userId}`);
            } catch (error: unknown) {
                // If subscription is invalid, delete it
                if (typeof error === 'object' && error !== null && 'statusCode' in error && (error as { statusCode: number }).statusCode === 410) {
                    await prisma.pushSubscription.delete({
                        where: { id: sub.id },
                    });
                    console.log(`Deleted invalid subscription for user ${userId}`);
                } else {
                    console.error(`Failed to send push to ${userId}:`, error);
                }
            }
        });

        await Promise.all(promises);
    } catch (error) {
        console.error('Error sending push notification:', error);
    }
}

export async function notifyResidentOfVisitorArrival(
    residentUserId: string,
    visitorName: string,
    purpose: string
): Promise<void> {
    await sendPushNotification(residentUserId, {
        title: '🔔 Visitor Arrived',
        body: `${visitorName} has arrived. Purpose: ${purpose}`,
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        data: {
            type: 'visitor_arrival',
            timestamp: new Date().toISOString(),
        },
    });
}
