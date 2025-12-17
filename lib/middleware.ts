import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/auth';

export interface AuthenticatedRequest extends NextRequest {
    user?: {
        userId: string;
        email: string;
        role: string;
        estateId: string;
    };
}

export function withAuth(
    handler: (req: AuthenticatedRequest, ...args: any[]) => Promise<NextResponse>,
    options?: { roles?: string[] }
) {
    return async (req: NextRequest, ...args: any[]) => {
        try {
            // Get token from Authorization header
            const authHeader = req.headers.get('authorization');
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return NextResponse.json(
                    { error: 'Unauthorized', message: 'Missing or invalid authorization header' },
                    { status: 401 }
                );
            }

            const token = authHeader.substring(7);
            const payload = verifyAccessToken(token);

            if (!payload) {
                return NextResponse.json(
                    { error: 'Unauthorized', message: 'Invalid or expired token' },
                    { status: 401 }
                );
            }

            // Check role if specified
            if (options?.roles && !options.roles.includes(payload.role)) {
                return NextResponse.json(
                    { error: 'Forbidden', message: 'Insufficient permissions' },
                    { status: 403 }
                );
            }

            // Attach user to request
            const authenticatedReq = req as AuthenticatedRequest;
            authenticatedReq.user = payload;

            return handler(authenticatedReq, ...args);
        } catch (error) {
            console.error('Auth middleware error:', error);
            return NextResponse.json(
                { error: 'Internal Server Error', message: 'Authentication failed' },
                { status: 500 }
            );
        }
    };
}

export function requireRole(...roles: string[]) {
    return { roles };
}

export async function verifyAuth(req: NextRequest) {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { success: false, error: 'Missing or invalid authorization header' };
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token);

    if (!payload) {
        return { success: false, error: 'Invalid or expired token' };
    }

    return { success: true, user: payload };
}
