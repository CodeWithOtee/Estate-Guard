import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    const otp = await prisma.otpCode.findFirst({
        where: { user: { email: 'adebayo.williams@example.com' } },
        orderBy: { createdAt: 'desc' },
    });
    console.log('LATEST_OTP:', otp?.code);
}
main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
