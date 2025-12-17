// Generate secure secrets for production deployment
// Run with: node scripts/generate-secrets.js

import crypto from 'crypto';

console.log('\n🔐 Production Secrets Generator\n');
console.log('Copy these values to your Vercel/Netlify environment variables:\n');
console.log('━'.repeat(60));

// Generate JWT secrets
const jwtSecret = crypto.randomBytes(32).toString('hex');
const jwtRefreshSecret = crypto.randomBytes(32).toString('hex');

console.log('\n📝 JWT Secrets:');
console.log(`JWT_SECRET=${jwtSecret}`);
console.log(`JWT_REFRESH_SECRET=${jwtRefreshSecret}`);

console.log('\n━'.repeat(60));
console.log('\n💡 Next steps:');
console.log('1. Generate VAPID keys: npx web-push generate-vapid-keys');
console.log('2. Set up Turso database: turso db create estate-visitor-control');
console.log('3. Get database URL: turso db show estate-visitor-control --url');
console.log('4. Create auth token: turso db tokens create estate-visitor-control');
console.log('5. Add all secrets to your hosting platform\n');
