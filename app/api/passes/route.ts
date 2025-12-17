import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { prisma } from '@/lib/prisma';
import { withAuth, requireRole } from '@/lib/middleware';
import { generatePin, generateShareUrl } from '@/lib/utils';
import { generateQRCode } from '@/lib/qr';
import { createAuditLog } from '@/lib/auth';

const createPassSchema = z.object({
    name: z.string().min(1, 'Visitor name is required'),
    phone: z.string().min(10, 'Valid phone number is required'),
    purpose: z.string().min(1, 'Purpose is required'),
    validFrom: z.string().datetime(),
    validTo: z.string().datetime(),
    maxUses: z.number().int().positive().default(1),
    vehiclePlate: z.string().optional(),
});

// GET /api/passes - List passes for resident
export const GET = withAuth(async (req) => {
    try {
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const where: any = {
            estateId: req.user.estateId,
        };

        // For residents, only show their home's passes
        if (req.user.role === 'resident') {
            const user = await prisma.user.findUnique({
                where: { id: req.user.userId },
                select: { homeId: true },
            });

            if (!user?.homeId) {
                return NextResponse.json({ error: 'No home assigned' }, { status: 400 });
            }

            where.homeId = user.homeId;
        }

        if (status) {
            where.status = status;
        }

        if (from) {
            where.validFrom = { gte: new Date(from) };
        }

        if (to) {
            where.validTo = { lte: new Date(to) };
        }

        const passes = await prisma.pass.findMany({
            where,
            include: {
                home: {
                    select: {
                        houseNo: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({
            passes: passes.map((pass: any) => ({
                id: pass.id,
                type: pass.type,
                code: pass.code,
                pin6: pass.pin6,
                validFrom: pass.validFrom,
                validTo: pass.validTo,
                maxUses: pass.maxUses,
                usedCount: pass.usedCount,
                status: pass.status,
                payload: JSON.parse(pass.payloadJson),
                home: pass.home,
                createdAt: pass.createdAt,
            })),
        });
    } catch (error) {
        console.error('Get passes error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('resident', 'admin'));

// POST /api/passes - Create new pass
export const POST = withAuth(async (req) => {
    try {
        const body = await req.json();
        const validation = createPassSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        if (!req.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { name, phone, purpose, validFrom, validTo, maxUses, vehiclePlate } = validation.data;

        // Get user's home
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: { homeId: true, estateId: true },
        });

        if (!user?.homeId) {
            return NextResponse.json(
                { error: 'Bad Request', message: 'No home assigned to user' },
                { status: 400 }
            );
        }

        // Generate code and PIN
        const code = nanoid(16);
        const pin6 = generatePin();

        // Create pass
        const pass = await prisma.pass.create({
            data: {
                estateId: user.estateId,
                homeId: user.homeId,
                type: vehiclePlate ? 'vehicle' : 'visitor',
                code,
                pin6,
                validFrom: new Date(validFrom),
                validTo: new Date(validTo),
                maxUses,
                usedCount: 0,
                status: 'active',
                payloadJson: JSON.stringify({
                    name,
                    phone,
                    purpose,
                    ...(vehiclePlate && { plate: vehiclePlate }),
                }),
            },
            include: {
                home: {
                    select: {
                        houseNo: true,
                    },
                },
            },
        });

        // Generate QR code
        const qrSvg = await generateQRCode(code);

        // Generate share URL
        const shareUrl = generateShareUrl(code, pin6);

        // Create audit log
        await createAuditLog(
            user.estateId,
            req.user.userId,
            'CREATE_PASS',
            'pass',
            pass.id,
            { name, purpose }
        );

        return NextResponse.json({
            id: pass.id,
            code: pass.code,
            pin6: pass.pin6,
            qrSvg,
            shareUrl,
            validFrom: pass.validFrom,
            validTo: pass.validTo,
            maxUses: pass.maxUses,
            payload: JSON.parse(pass.payloadJson),
            home: pass.home,
        }, { status: 201 });
    } catch (error) {
        console.error('Create pass error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}, requireRole('resident', 'admin'));
