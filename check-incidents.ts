import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const incidents = await prisma.incident.findMany({
        include: { createdBy: true, estate: true }
    });
    console.log('INCIDENTS:', JSON.stringify(incidents, null, 2));
}
main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
