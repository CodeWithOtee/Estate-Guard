import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('en-NG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(d);
}

export function formatDateShort(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('en-NG', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(d);
}

export function isPassExpired(validTo: Date | string): boolean {
    const expiry = typeof validTo === 'string' ? new Date(validTo) : validTo;
    return expiry < new Date();
}

export function isPassActive(validFrom: Date | string, validTo: Date | string): boolean {
    const now = new Date();
    const from = typeof validFrom === 'string' ? new Date(validFrom) : validFrom;
    const to = typeof validTo === 'string' ? new Date(validTo) : validTo;
    return from <= now && now <= to;
}

export function generatePin(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateShareUrl(code: string, pin: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return `${baseUrl}/pass/${code}?pin=${pin}`;
}

export function generateWhatsAppShareText(
    visitorName: string,
    pin: string,
    validUntil: string,
    shareUrl: string
): string {
    return encodeURIComponent(
        `🏘️ Estate Visitor Pass\n\n` +
        `Visitor: ${visitorName}\n` +
        `PIN: ${pin}\n` +
        `Valid until: ${validUntil}\n\n` +
        `Show this at the gate or use: ${shareUrl}`
    );
}

export function formatPlate(plate: string): string {
    return plate.toUpperCase().trim();
}

export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
    // Nigerian phone format: +234XXXXXXXXXX or 0XXXXXXXXXX
    const phoneRegex = /^(\+234|0)[789]\d{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

export function sanitizePhone(phone: string): string {
    const cleaned = phone.replace(/\s/g, '');
    if (cleaned.startsWith('0')) {
        return '+234' + cleaned.substring(1);
    }
    return cleaned;
}
