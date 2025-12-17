import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { formatPlate } from '@/lib/utils';

const plateSchema = z.object({
    plate: z.string().min(1),
});

export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const validation = plateSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const plate = formatPlate(validation.data.plate);

        // 1. Check Vehicle Whitelist
        const vehicle = await prisma.vehicle.findFirst({
            where: {
                plate,
                home: {
                    estateId: req.user.estateId,
                },
                enabled: true,
            },
            include: {
                home: {
                    select: {
                        houseNo: true,
                        id: true,
                    },
                },
            },
        });

        if (vehicle) {
            return NextResponse.json({
                approved: true,
                matchType: 'whitelist',
                vehicle: {
                    plate: vehicle.plate,
                    label: vehicle.label,
                },
                home: vehicle.home,
                actions: ['enter', 'exit'],
            });
        }

        // 2. Check Active Vehicle Passes
        const now = new Date();
        const pass = await prisma.pass.findFirst({
            where: {
                estateId: req.user.estateId,
                type: 'vehicle',
                status: 'active',
                validFrom: { lte: now },
                validTo: { gte: now },
                payloadJson: {
                    contains: plate, // Simple string check, ideally parse JSON
                },
            },
            include: {
                home: {
                    select: {
                        houseNo: true,
                        id: true,
                    },
                },
            },
        });

        // Verify JSON payload strictly
        if (pass) {
            const payload = JSON.parse(pass.payloadJson);
            if (formatPlate(payload.plate) === plate) {
                if (pass.usedCount < pass.maxUses) {
                    return NextResponse.json({
                        approved: true,
                        matchType: 'pass',
                        passId: pass.id,
                        visitor: payload,
                        home: pass.home,
                        validUntil: pass.validTo,
                        actions: ['enter', 'exit'],
                    });
                }
            }
        }

        // 3. No match found
        return NextResponse.json({
            approved: false,
            matchType: 'unknown',
            message: 'Vehicle not found in whitelist or active passes',
        });

    } catch (error) {
        console.error('Plate check error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('guard', 'admin'));
