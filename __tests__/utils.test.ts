import { describe, it, expect } from 'vitest';
import {
    formatDate,
    formatDateShort,
    isPassExpired,
    isPassActive,
    generatePin,
    formatPlate,
    validateEmail,
    validatePhone,
    sanitizePhone,
} from '../lib/utils';

describe('Date Utilities', () => {
    it('should format date correctly', () => {
        const date = new Date('2024-01-15T10:30:00');
        const formatted = formatDate(date);
        expect(formatted).toContain('Jan');
        expect(formatted).toContain('15');
    });

    it('should format date short correctly', () => {
        const date = new Date('2024-01-15T10:30:00');
        const formatted = formatDateShort(date);
        expect(formatted).toContain('Jan');
        expect(formatted).not.toContain('2024');
    });

    it('should detect expired pass', () => {
        const pastDate = new Date('2020-01-01');
        expect(isPassExpired(pastDate)).toBe(true);
    });

    it('should detect non-expired pass', () => {
        const futureDate = new Date('2030-01-01');
        expect(isPassExpired(futureDate)).toBe(false);
    });

    it('should detect active pass', () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        expect(isPassActive(yesterday, tomorrow)).toBe(true);
    });

    it('should detect inactive pass', () => {
        const pastStart = new Date('2020-01-01');
        const pastEnd = new Date('2020-01-02');

        expect(isPassActive(pastStart, pastEnd)).toBe(false);
    });
});

describe('PIN Generation', () => {
    it('should generate 6-digit PIN', () => {
        const pin = generatePin();
        expect(pin).toHaveLength(6);
        expect(Number(pin)).toBeGreaterThanOrEqual(100000);
        expect(Number(pin)).toBeLessThanOrEqual(999999);
    });

    it('should generate different PINs', () => {
        const pin1 = generatePin();
        const pin2 = generatePin();
        // Very unlikely to be the same
        expect(pin1).not.toBe(pin2);
    });
});

describe('Plate Formatting', () => {
    it('should uppercase plate', () => {
        expect(formatPlate('abc123')).toBe('ABC123');
    });

    it('should trim whitespace', () => {
        expect(formatPlate('  ABC123  ')).toBe('ABC123');
    });

    it('should handle mixed case', () => {
        expect(formatPlate('  AbC-123  ')).toBe('ABC-123');
    });
});

describe('Email Validation', () => {
    it('should validate correct email', () => {
        expect(validateEmail('test@example.com')).toBe(true);
        expect(validateEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email', () => {
        expect(validateEmail('invalid')).toBe(false);
        expect(validateEmail('test@')).toBe(false);
        expect(validateEmail('@example.com')).toBe(false);
        expect(validateEmail('test @example.com')).toBe(false);
    });
});

describe('Phone Validation', () => {
    it('should validate Nigerian phone numbers', () => {
        expect(validatePhone('+2348012345678')).toBe(true);
        expect(validatePhone('08012345678')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
        expect(validatePhone('1234')).toBe(false);
        expect(validatePhone('+1234567890')).toBe(false);
        expect(validatePhone('12345678901')).toBe(false);
    });

    it('should handle spaces in phone numbers', () => {
        expect(validatePhone('0801 234 5678')).toBe(true);
        expect(validatePhone('+234 801 234 5678')).toBe(true);
    });
});

describe('Phone Sanitization', () => {
    it('should convert local to international format', () => {
        expect(sanitizePhone('08012345678')).toBe('+2348012345678');
    });

    it('should keep international format', () => {
        expect(sanitizePhone('+2348012345678')).toBe('+2348012345678');
    });

    it('should remove spaces', () => {
        expect(sanitizePhone('0801 234 5678')).toBe('+2348012345678');
    });
});
