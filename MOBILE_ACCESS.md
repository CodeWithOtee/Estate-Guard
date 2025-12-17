# 📱 Mobile Access Guide

## Quick Access

### Your Network Details
- **Computer IP:** `192.168.1.46`
- **Mobile URL:** `http://192.168.1.46:3000`
- **Desktop URL:** `http://localhost:3000`

## Step-by-Step Setup

### 1. Connect to Same Wi-Fi Network
Ensure your phone and computer are on the **same Wi-Fi network** (e.g., your home/office Wi-Fi).

### 2. Start the Development Server

On your computer, run:
```bash
npm run dev
```

The server will start on `http://0.0.0.0:3000` (accessible from all network devices).

### 3. Access from Mobile

On your phone's browser, navigate to:
```
http://192.168.1.46:3000
```

### 4. Install as PWA (Optional)

Once the app loads on your phone:

**For Android (Chrome/Edge):**
1. Tap the menu (⋮) in the top-right
2. Select "Add to Home screen" or "Install app"
3. Confirm installation

**For iOS (Safari):**
1. Tap the Share button (□↑)
2. Scroll and tap "Add to Home Screen"
3. Tap "Add"

The app will now appear on your home screen like a native app!

## Features Available on Mobile

✅ **Resident Portal**
- Create visitor passes
- Share passes via WhatsApp
- View pass history
- Manage profile
- Enable push notifications

✅ **Guard Portal**
- Scan QR codes using camera
- Verify PINs
- Check license plates
- Log entries/exits

✅ **Admin Portal**
- Manage residents
- View reports
- Access audit logs

## Troubleshooting

### Can't Access from Phone?

1. **Check Wi-Fi:** Ensure both devices are on the same network
2. **Check Firewall:** Windows Firewall might block the connection
   - Go to Windows Defender Firewall
   - Allow Node.js through the firewall
3. **Verify IP Address:** Run `ipconfig` on your computer to confirm the IP hasn't changed
4. **Restart Server:** Stop (Ctrl+C) and restart `npm run dev`

### Find Your IP Address

If your IP address changes, run this command on your computer:
```bash
ipconfig | findstr IPv4
```

Update the `.env` file with the new IP:
```
NEXT_PUBLIC_APP_URL="http://YOUR_NEW_IP:3000"
```

Then restart the server.

## Production Deployment

For permanent access (not just local network), see [DEPLOYMENT.md](./DEPLOYMENT.md) for instructions on deploying to:
- Vercel
- Railway
- DigitalOcean
- AWS/Azure/GCP

## Security Notes

⚠️ **Development Mode**
- The current setup is for **development only**
- Do not expose this to the public internet
- For production, use HTTPS and proper security measures

✅ **Production Mode**
- Use environment variables for secrets
- Enable HTTPS/SSL
- Configure proper CORS policies
- Set up rate limiting
- Use production database (PostgreSQL)

---

**Need Help?** Check the main [README.md](./README.md) or [SETUP.md](./SETUP.md)
