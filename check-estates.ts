import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const admin = await prisma.user.findUnique({ where: { email: 'admin@lagosestate.com' } });
    const resident = await prisma.user.findUnique({ where: { email: 'adebayo.williams@example.com' } });

    console.log('Admin Estate ID:', admin?.estateId);
    console.log('Resident Estate ID:', resident?.estateId);

    const incidents = await prisma.incident.findMany({
        where: { estateId: admin?.estateId }
    });
    console.log('Incidents for Admin Estate:', incidents.length);
}
main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
