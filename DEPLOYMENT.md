# Estate Visitor Control - Deployment Guide

## Quick Start with Docker

The easiest way to deploy the complete application:

### 1. Prerequisites
- Docker & Docker Compose installed
- `.env` file configured

### 2. Deploy Everything

```bash
# Clone/navigate to project
cd estate-visitor-control

# Create .env file
cp .env.example .env

# Edit .env with your secrets
nano .env

# Start everything
docker-compose up -d
```

This will:
- Start PostgreSQL database
- Run database migrations
- Seed sample data
- Start the Next.js application
- Make it available at `http://localhost:3000`

### 3. Access the Application

- **URL**: `http://localhost:3000`
- **Admin**: `admin@estate.com`
- **Guard**: `guard1@estate.com`
- **Resident**: `resident1@estate.com`

OTP codes will be logged in the container logs:
```bash
docker logs estate_app
```

## Manual Deployment

### Option 1: Vercel (Recommended for Frontend)

1. Push code to GitHub
2. Import to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy PostgreSQL separately (Neon, Supabase, Railway)

### Option 2: Railway

1. Create new project on Railway
2. Add PostgreSQL service
3. Add Web service from GitHub
4. Set environment variables
5. Deploy

### Option 3: VPS (DigitalOcean, AWS, etc.)

```bash
# Install Node.js & PostgreSQL
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql

# Setup PostgreSQL
sudo -u postgres createdb estate_visitor_control

# Clone & setup app
git clone <your-repo>
cd estate-visitor-control
npm install
npm run db:generate
npm run db:push
npm run db:seed

# Build & start
npm run build
npm start
```

### Option 4: PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start app
pm2 start npm --name "estate-app" -- start

# Save PM2 config
pm2 save
pm2 startup
```

## Environment Variables

Required for production:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/estate_visitor_control"

# JWT Secrets (generate strong random strings)
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-min-32-chars"

# Email (Optional - for OTP delivery)
EMAIL_FROM="noreply@yourdomain.com"
EMAIL_SERVER_HOST="smtp.sendgrid.net"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="apikey"
EMAIL_SERVER_PASSWORD="your-sendgrid-api-key"

# SMS (Optional - for OTP delivery)
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"

# App
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

## SSL/HTTPS Setup

### With Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### With Caddy (Automatic HTTPS)

```
yourdomain.com {
    reverse_proxy localhost:3000
}
```

## Database Backups

### Automated Daily Backups

```bash
# Create backup script
cat > /usr/local/bin/backup-estate-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/estate"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
pg_dump estate_visitor_control > $BACKUP_DIR/backup_$DATE.sql
# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
EOF

chmod +x /usr/local/bin/backup-estate-db.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-estate-db.sh
```

## Monitoring

### Health Check Endpoint

Add to `app/api/health/route.ts`:

```typescript
export async function GET() {
  return Response.json({ status: 'ok', timestamp: new Date().toISOString() });
}
```

### Uptime Monitoring

Use services like:
- UptimeRobot
- Pingdom
- Better Uptime

## Scaling

### Horizontal Scaling

1. Use load balancer (Nginx, HAProxy)
2. Run multiple app instances
3. Use Redis for session storage
4. Use PostgreSQL connection pooling (PgBouncer)

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX CONCURRENTLY idx_passes_estate_status ON passes(estate_id, status);
CREATE INDEX CONCURRENTLY idx_events_occurred_at ON events(occurred_at DESC);
```

## Security Checklist

- [ ] Change all default passwords
- [ ] Use strong JWT secrets (min 32 characters)
- [ ] Enable HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Enable database connection encryption
- [ ] Regular security updates
- [ ] Monitor logs for suspicious activity
- [ ] Set up rate limiting
- [ ] Enable CORS properly
- [ ] Use environment variables (never commit secrets)

## Troubleshooting

### App won't start

```bash
# Check logs
docker logs estate_app

# Check database connection
docker exec -it estate_db psql -U postgres -d estate_visitor_control -c "SELECT 1"

# Restart services
docker-compose restart
```

### Database migration issues

```bash
# Reset database (CAUTION: deletes all data)
docker-compose down -v
docker-compose up -d
```

### Performance issues

```bash
# Check database connections
docker exec -it estate_db psql -U postgres -c "SELECT count(*) FROM pg_stat_activity"

# Analyze slow queries
docker exec -it estate_db psql -U postgres -d estate_visitor_control -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10"
```

## Support

For deployment issues:
1. Check logs: `docker logs estate_app`
2. Verify environment variables
3. Test database connection
4. Review SETUP.md for local development
