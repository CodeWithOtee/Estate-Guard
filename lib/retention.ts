import { prisma } from './prisma';
import { subDays } from 'date-fns';

// ============================================
// Data Retention Configuration
// ============================================

const RETENTION_POLICIES = {
    // Events older than this will be deleted
    events: parseInt(process.env.EVENT_RETENTION_DAYS || '90', 10),

    // Expired passes older than this will be deleted
    expiredPasses: parseInt(process.env.EXPIRED_PASS_RETENTION_DAYS || '60', 10),

    // Revoked passes older than this will be deleted
    revokedPasses: parseInt(process.env.REVOKED_PASS_RETENTION_DAYS || '30', 10),

    // Audit logs older than this will be deleted
    auditLogs: parseInt(process.env.AUDIT_LOG_RETENTION_DAYS || '365', 10),

    // Incidents older than this will be deleted
    incidents: parseInt(process.env.INCIDENT_RETENTION_DAYS || '180', 10),
};

// ============================================
// Cleanup Functions
// ============================================

export async function cleanupOldEvents(estateId?: string): Promise<number> {
    const cutoffDate = subDays(new Date(), RETENTION_POLICIES.events);

    const result = await prisma.event.deleteMany({
        where: {
            ...(estateId && { estateId }),
            occurredAt: {
                lt: cutoffDate,
            },
        },
    });

    console.log(`🗑️ Deleted ${result.count} old events (older than ${RETENTION_POLICIES.events} days)`);
    return result.count;
}

export async function cleanupExpiredPasses(estateId?: string): Promise<number> {
    const cutoffDate = subDays(new Date(), RETENTION_POLICIES.expiredPasses);

    const result = await prisma.pass.deleteMany({
        where: {
            ...(estateId && { estateId }),
            status: 'expired',
            validTo: {
                lt: cutoffDate,
            },
        },
    });

    console.log(`🗑️ Deleted ${result.count} expired passes (older than ${RETENTION_POLICIES.expiredPasses} days)`);
    return result.count;
}

export async function cleanupRevokedPasses(estateId?: string): Promise<number> {
    const cutoffDate = subDays(new Date(), RETENTION_POLICIES.revokedPasses);

    const result = await prisma.pass.deleteMany({
        where: {
            ...(estateId && { estateId }),
            status: 'revoked',
            updatedAt: {
                lt: cutoffDate,
            },
        },
    });

    console.log(`🗑️ Deleted ${result.count} revoked passes (older than ${RETENTION_POLICIES.revokedPasses} days)`);
    return result.count;
}

export async function cleanupOldAuditLogs(estateId?: string): Promise<number> {
    const cutoffDate = subDays(new Date(), RETENTION_POLICIES.auditLogs);

    const result = await prisma.auditLog.deleteMany({
        where: {
            ...(estateId && { estateId }),
            createdAt: {
                lt: cutoffDate,
            },
        },
    });

    console.log(`🗑️ Deleted ${result.count} audit logs (older than ${RETENTION_POLICIES.auditLogs} days)`);
    return result.count;
}

export async function cleanupOldIncidents(estateId?: string): Promise<number> {
    const cutoffDate = subDays(new Date(), RETENTION_POLICIES.incidents);

    const result = await prisma.incident.deleteMany({
        where: {
            ...(estateId && { estateId }),
            createdAt: {
                lt: cutoffDate,
            },
        },
    });

    console.log(`🗑️ Deleted ${result.count} incidents (older than ${RETENTION_POLICIES.incidents} days)`);
    return result.count;
}

// ============================================
// Main Retention Job
// ============================================

export interface RetentionJobResult {
    success: boolean;
    timestamp: Date;
    deletedCounts: {
        events: number;
        expiredPasses: number;
        revokedPasses: number;
        auditLogs: number;
        incidents: number;
    };
    totalDeleted: number;
    error?: string;
}

export async function runDataRetentionJob(estateId?: string): Promise<RetentionJobResult> {
    console.log('🔄 Starting data retention job...');
    const startTime = Date.now();

    try {
        const [events, expiredPasses, revokedPasses, auditLogs, incidents] = await Promise.all([
            cleanupOldEvents(estateId),
            cleanupExpiredPasses(estateId),
            cleanupRevokedPasses(estateId),
            cleanupOldAuditLogs(estateId),
            cleanupOldIncidents(estateId),
        ]);

        const totalDeleted = events + expiredPasses + revokedPasses + auditLogs + incidents;
        const duration = Date.now() - startTime;

        console.log(`✅ Data retention job completed in ${duration}ms`);
        console.log(`📊 Total records deleted: ${totalDeleted}`);

        // Log the retention job execution
        // Note: Skipping audit log creation as it requires a valid user ID
        // In production, create a system user for automated jobs
        console.log('📝 Retention job completed:', {
            deletedCounts: { events, expiredPasses, revokedPasses, auditLogs, incidents },
            totalDeleted,
            duration,
        });

        return {
            success: true,
            timestamp: new Date(),
            deletedCounts: {
                events,
                expiredPasses,
                revokedPasses,
                auditLogs,
                incidents,
            },
            totalDeleted,
        };
    } catch (error) {
        console.error('❌ Data retention job failed:', error);

        return {
            success: false,
            timestamp: new Date(),
            deletedCounts: {
                events: 0,
                expiredPasses: 0,
                revokedPasses: 0,
                auditLogs: 0,
                incidents: 0,
            },
            totalDeleted: 0,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

// ============================================
// Scheduled Job Runner
// ============================================

export async function scheduleDataRetentionJob(): Promise<void> {
    // Run immediately on startup
    await runDataRetentionJob();

    // Schedule to run daily at 2 AM
    const runDaily = () => {
        const now = new Date();
        const next2AM = new Date(now);
        next2AM.setHours(2, 0, 0, 0);

        // If it's past 2 AM today, schedule for tomorrow
        if (now > next2AM) {
            next2AM.setDate(next2AM.getDate() + 1);
        }

        const timeUntilNext = next2AM.getTime() - now.getTime();

        setTimeout(async () => {
            await runDataRetentionJob();
            runDaily(); // Schedule next run
        }, timeUntilNext);

        console.log(`⏰ Next data retention job scheduled for ${next2AM.toLocaleString()}`);
    };

    runDaily();
}

// ============================================
// Manual Cleanup Helpers
// ============================================

export async function getRetentionStats(estateId?: string) {
    const cutoffDates = {
        events: subDays(new Date(), RETENTION_POLICIES.events),
        expiredPasses: subDays(new Date(), RETENTION_POLICIES.expiredPasses),
        revokedPasses: subDays(new Date(), RETENTION_POLICIES.revokedPasses),
        auditLogs: subDays(new Date(), RETENTION_POLICIES.auditLogs),
        incidents: subDays(new Date(), RETENTION_POLICIES.incidents),
    };

    const [oldEvents, oldExpiredPasses, oldRevokedPasses, oldAuditLogs, oldIncidents] = await Promise.all([
        prisma.event.count({
            where: {
                ...(estateId && { estateId }),
                occurredAt: { lt: cutoffDates.events },
            },
        }),
        prisma.pass.count({
            where: {
                ...(estateId && { estateId }),
                status: 'expired',
                validTo: { lt: cutoffDates.expiredPasses },
            },
        }),
        prisma.pass.count({
            where: {
                ...(estateId && { estateId }),
                status: 'revoked',
                updatedAt: { lt: cutoffDates.revokedPasses },
            },
        }),
        prisma.auditLog.count({
            where: {
                ...(estateId && { estateId }),
                createdAt: { lt: cutoffDates.auditLogs },
            },
        }),
        prisma.incident.count({
            where: {
                ...(estateId && { estateId }),
                createdAt: { lt: cutoffDates.incidents },
            },
        }),
    ]);

    return {
        policies: RETENTION_POLICIES,
        cutoffDates,
        eligibleForDeletion: {
            events: oldEvents,
            expiredPasses: oldExpiredPasses,
            revokedPasses: oldRevokedPasses,
            auditLogs: oldAuditLogs,
            incidents: oldIncidents,
        },
        totalEligible: oldEvents + oldExpiredPasses + oldRevokedPasses + oldAuditLogs + oldIncidents,
    };
}
