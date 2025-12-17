'use client';

import { Html5QrcodeScanner } from 'html5-qrcode';
import { useEffect, useRef } from 'react';

interface QrScannerProps {
    onScanSuccess: (decodedText: string) => void;
    onScanFailure?: (error: any) => void;
}

export default function QrScanner({ onScanSuccess, onScanFailure }: QrScannerProps) {
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    useEffect(() => {
        // Initialize scanner
        // The element ID must match the div ID below
        const scannerId = 'reader';

        // Prevent multiple initializations
        if (scannerRef.current) {
            return;
        }

        const scanner = new Html5QrcodeScanner(
            scannerId,
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            },
            /* verbose= */ false
        );

        scanner.render(
            (decodedText) => {
                // Stop scanning after success if needed, or just callback
                // scanner.clear(); 
                onScanSuccess(decodedText);
            },
            (errorMessage) => {
                if (onScanFailure) {
                    onScanFailure(errorMessage);
                }
            }
        );

        scannerRef.current = scanner;

        // Cleanup
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(error => {
                    console.error("Failed to clear html5-qrcode scanner. ", error);
                });
                scannerRef.current = null;
            }
        };
    }, [onScanSuccess, onScanFailure]);

    return (
        <div className="w-full max-w-sm mx-auto overflow-hidden rounded-lg border border-gray-200">
            <div id="reader" className="w-full"></div>
            <p className="text-center text-sm text-gray-500 p-2">
                Point camera at visitor's QR code
            </p>
        </div>
    );
}
