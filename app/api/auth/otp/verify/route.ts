import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
    verifyOtpCode,
    generateAccessToken,
    generateRefreshToken,
    storeRefreshToken,
} from '@/lib/auth';

const verifySchema = z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
    code: z.string().length(6),
}).refine((data) => data.email || data.phone, {
    message: 'Either email or phone must be provided',
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const validation = verifySchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { email, phone, code } = validation.data;

        // Find user
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    email ? { email } : {},
                    phone ? { phone } : {},
                ],
                isActive: true,
            },
            include: {
                home: true,
                estate: true,
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'Not Found', message: 'User not found' },
                { status: 404 }
            );
        }

        // Verify OTP
        const isValid = await verifyOtpCode(user.id, code);

        if (!isValid) {
            return NextResponse.json(
                { error: 'Unauthorized', message: 'Invalid or expired OTP' },
                { status: 401 }
            );
        }

        // Generate tokens
        const tokenPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            estateId: user.estateId,
        };

        const accessToken = generateAccessToken(tokenPayload);
        const refreshToken = generateRefreshToken(tokenPayload);

        // Store refresh token
        await storeRefreshToken(user.id, refreshToken);

        // Create response with httpOnly cookie for refresh token
        const response = NextResponse.json({
            success: true,
            accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                estateId: user.estateId,
                homeId: user.homeId,
                home: user.home ? {
                    id: user.home.id,
                    houseNo: user.home.houseNo,
                } : null,
                estate: {
                    id: user.estate.id,
                    name: user.estate.name,
                },
            },
        });

        // Set httpOnly cookie for refresh token
        response.cookies.set('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60, // 7 days
            path: '/',
        });

        return response;
    } catch (error) {
        console.error('OTP verify error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error', message: 'Failed to verify OTP' },
            { status: 500 }
        );
    }
}
