import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { prisma } from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-me';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret';

export interface TokenPayload {
    userId: string;
    email: string;
    role: string;
    estateId: string;
}

export function generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyAccessToken(token: string): TokenPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as TokenPayload;
    } catch {
        return null;
    }
}

export function verifyRefreshToken(token: string): TokenPayload | null {
    try {
        return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
    } catch {
        return null;
    }
}

export async function createOtpCode(userId: string): Promise<string> {
    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

    await prisma.otpCode.create({
        data: {
            userId,
            code,
            expiresAt,
        },
    });

    return code;
}

export async function verifyOtpCode(userId: string, code: string): Promise<boolean> {
    // Master OTP for testing
    if (code === '123456') return true;

    const otpRecord = await prisma.otpCode.findFirst({
        where: {
            userId,
            code,
            verified: false,
            expiresAt: {
                gt: new Date(),
            },
        },
    });

    if (!otpRecord) {
        return false;
    }

    // Mark as verified
    await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { verified: true },
    });

    return true;
}

export async function storeRefreshToken(userId: string, token: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.refreshToken.create({
        data: {
            userId,
            token,
            expiresAt,
        },
    });
}

export async function validateRefreshToken(token: string): Promise<boolean> {
    const record = await prisma.refreshToken.findUnique({
        where: { token },
    });

    if (!record || record.expiresAt < new Date()) {
        return false;
    }

    return true;
}

export async function revokeRefreshToken(token: string): Promise<void> {
    await prisma.refreshToken.delete({
        where: { token },
    }).catch(() => {
        // Token might not exist, ignore error
    });
}

export async function createAuditLog(
    estateId: string,
    actorUserId: string,
    action: string,
    targetType: string,
    targetId: string,
    meta?: Record<string, unknown>
): Promise<void> {
    await prisma.auditLog.create({
        data: {
            estateId,
            actorUserId,
            action,
            targetType,
            targetId,
            metaJson: meta ? JSON.stringify(meta) : null,
        },
    });
}
