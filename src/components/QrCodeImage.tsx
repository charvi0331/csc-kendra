import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QrCodeImageProps {
  value: string;
  size?: number;
  className?: string;
  alt?: string;
  onDataUrlReady?: (url: string) => void;
}

export function QrCodeImage({
  value,
  size = 240,
  className = '',
  alt = 'Scannable QR code for Charvi Cyber Center',
  onDataUrlReady,
}: QrCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value, {
      width: Math.max(256, size * 2),
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!active) return;
        setDataUrl(url);
        if (onDataUrlReady) onDataUrlReady(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size, onDataUrlReady]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-slate-100 border border-slate-200 rounded-lg animate-pulse ${className}`}
        aria-label="Generating QR code"
      />
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={alt}
      className={`rounded-lg bg-white ${className}`}
    />
  );
}
