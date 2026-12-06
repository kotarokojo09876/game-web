import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeCardProps {
  value: string;
  label?: string;
  size?: number;
}

export function QrCodeCard({ value, label, size = 156 }: QrCodeCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: '#0B1021', light: '#FFFFFF' } })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) return null;

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-2xl border border-slate-700 bg-white p-3">
      <img src={dataUrl} alt={label ?? 'QR Code'} width={size} height={size} className="rounded" />
      {label && <span className="text-[11px] font-mono font-bold text-slate-900">{label}</span>}
    </div>
  );
}
