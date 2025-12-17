import QRCode from 'qrcode';

export async function generateQRCode(data: string): Promise<string> {
    try {
        // Generate QR code as SVG string
        const qrSvg = await QRCode.toString(data, {
            type: 'svg',
            width: 300,
            margin: 2,
            color: {
                dark: '#1BAA59', // Green color
                light: '#FFFFFF', // White background
            },
        });
        return qrSvg;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
}

export async function generateQRCodeDataURL(data: string): Promise<string> {
    try {
        // Generate QR code as data URL for images
        const qrDataUrl = await QRCode.toDataURL(data, {
            width: 300,
            margin: 2,
            color: {
                dark: '#1BAA59',
                light: '#FFFFFF',
            },
        });
        return qrDataUrl;
    } catch (error) {
        console.error('Error generating QR code data URL:', error);
        throw new Error('Failed to generate QR code');
    }
}
