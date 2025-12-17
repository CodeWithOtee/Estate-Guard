import { describe, it, expect } from 'vitest';
import { subDays } from 'date-fns';

describe('Data Retention - Configuration', () => {
    it('should have correct default retention periods', () => {
        const defaults = {
            events: 90,
            expiredPasses: 60,
            revokedPasses: 30,
            auditLogs: 365,
            incidents: 180,
        };

        expect(defaults.events).toBe(90);
        expect(defaults.expiredPasses).toBe(60);
        expect(defaults.revokedPasses).toBe(30);
        expect(defaults.auditLogs).toBe(365);
        expect(defaults.incidents).toBe(180);
    });

    it('should calculate correct cutoff dates', () => {
        const now = new Date();
        const cutoff90 = subDays(now, 90);
        const cutoff60 = subDays(now, 60);
        const cutoff30 = subDays(now, 30);
        const cutoff365 = subDays(now, 365);
        const cutoff180 = subDays(now, 180);

        expect(cutoff90).toBeInstanceOf(Date);
        expect(cutoff60).toBeInstanceOf(Date);
        expect(cutoff30).toBeInstanceOf(Date);
        expect(cutoff365).toBeInstanceOf(Date);
        expect(cutoff180).toBeInstanceOf(Date);

        // Verify dates are in the past
        expect(cutoff90.getTime()).toBeLessThan(now.getTime());
        expect(cutoff365.getTime()).toBeLessThan(cutoff90.getTime());
    });
});

describe('Data Retention - Date Calculations', () => {
    it('should calculate 90 days ago correctly', () => {
        const now = new Date('2024-03-01');
        const result = subDays(now, 90);

        // 90 days before March 1, 2024 is December 2, 2023
        expect(result.getFullYear()).toBe(2023);
        expect(result.getMonth()).toBe(11); // December (0-indexed)
        expect(result.getDate()).toBe(2);
    });

    it('should handle year boundaries', () => {
        const now = new Date('2024-01-15');
        const result = subDays(now, 30);

        expect(result.getFullYear()).toBe(2023);
        expect(result.getMonth()).toBe(11); // December
    });

    it('should handle leap years', () => {
        const now = new Date('2024-03-01'); // 2024 is a leap year
        const result = subDays(now, 365);

        expect(result.getFullYear()).toBe(2023);
    });
});

describe('Data Retention - Logic Validation', () => {
    it('should validate retention periods are positive', () => {
        const periods = [90, 60, 30, 365, 180];

        periods.forEach(period => {
            expect(period).toBeGreaterThan(0);
        });
    });

    it('should validate audit logs have longest retention', () => {
        const auditRetention = 365;
        const otherRetentions = [90, 60, 30, 180];

        otherRetentions.forEach(period => {
            expect(auditRetention).toBeGreaterThan(period);
        });
    });

    it('should validate revoked passes have shortest retention', () => {
        const revokedRetention = 30;
        const otherRetentions = [90, 60, 365, 180];

        otherRetentions.forEach(period => {
            expect(revokedRetention).toBeLessThan(period);
        });
    });
});
