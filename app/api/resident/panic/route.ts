import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { sendPushNotification } from '@/lib/push';

export const POST = withAuth(async (req) => {
    try {
        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            include: {
                home: true,
                estate: true,
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Create Incident
        const incident = await prisma.incident.create({
            data: {
                estateId: user.estateId,
                severity: 'high',
                note: `🚨 PANIC ALERT TRIGGERED by ${user.name} (House ${user.home?.houseNo || 'N/A'})`,
                createdByUserId: user.id,
            },
        });

        // Notify Guards (Find all guards in the estate)
        const guards = await prisma.user.findMany({
            where: {
                estateId: user.estateId,
                role: 'guard',
                isActive: true,
            },
        });

        // Send Push Notifications to Guards
        const notificationPromises = guards.map(guard =>
            sendPushNotification(guard.id, {
                title: '🚨 PANIC ALERT',
                body: `${user.name} in House ${user.home?.houseNo || 'N/A'} has triggered a panic alarm!`,
                data: {
                    type: 'panic',
                    incidentId: incident.id,
                    url: '/guard/incidents', // Redirect guard to incidents page
                },
            })
        );

        await Promise.allSettled(notificationPromises);

        return NextResponse.json({
            success: true,
            message: 'Panic alert sent successfully',
            incidentId: incident.id,
        });

    } catch (error) {
        console.error('Panic alert error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('resident'));
