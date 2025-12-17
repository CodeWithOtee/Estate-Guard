import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createOtpCode } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/mail';

const requestSchema = z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
}).refine((data) => data.email || data.phone, {
    message: 'Either email or phone must be provided',
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const validation = requestSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Validation Error', message: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { email, phone } = validation.data;

        // Find user by email or phone
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    email ? { email } : {},
                    phone ? { phone } : {},
                ],
                isActive: true,
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'Not Found', message: 'User not found or inactive' },
                { status: 404 }
            );
        }

        // Generate OTP
        const otpCode = await createOtpCode(user.id);

        // Send OTP via email
        if (email) {
            await sendOtpEmail(email, otpCode);
        } else {
            // TODO: Implement SMS sending here
            console.log(`📱 SMS for ${phone}: ${otpCode} (SMS not configured)`);
        }

        // Keep logging for dev/debug purposes
        console.log(`🔐 OTP for ${user.email || user.phone}: ${otpCode}`);

        return NextResponse.json({
            success: true,
            message: 'OTP sent successfully',
            // In development, include OTP in response (REMOVE IN PRODUCTION)
            ...(process.env.NODE_ENV === 'development' && { otp: otpCode }),
        });
    } catch (error) {
        console.error('OTP request error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error', message: 'Failed to send OTP' },
            { status: 500 }
        );
    }
}
