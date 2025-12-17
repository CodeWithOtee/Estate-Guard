import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        const userCount = await prisma.user.count();
        console.log(`Successfully connected! User count: ${userCount}`);

        const admin = await prisma.user.findFirst({
            where: { email: 'admin@lagosestate.com' }
        });
        console.log('Admin user found:', admin ? 'Yes' : 'No');

    } catch (e) {
        console.error('Connection failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
