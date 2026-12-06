import { useState } from 'react';
import { Cat } from 'lucide-react';

interface KittenPortraitProps {
  src: string;
  alt: string;
  studioTint?: string;
  pedestalAccent?: string;
  className?: string;
  imgClassName?: string;
  showPedestal?: boolean;
}

export function KittenPortrait({
  src,
  alt,
  studioTint = '#F1F5F9',
  pedestalAccent = '#CBD5E1',
  className = '',
  imgClassName = '',
  showPedestal = true,
}: KittenPortraitProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center rounded-xl border border-slate-200/80 p-6 text-slate-500 ${className}`}
        style={{ backgroundColor: studioTint }}
      >
        <Cat className="h-12 w-12 text-slate-400" strokeWidth={1.5} />
        <span className="mt-2 text-xs font-medium text-slate-600">{alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={
        showPedestal
          ? {
              background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${studioTint} 72%)`,
            }
          : undefined
      }
    >
      {showPedestal && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[10%] left-1/2 h-6 w-[58%] -translate-x-1/2 rounded-[100%] opacity-45 blur-md"
          style={{ backgroundColor: pedestalAccent }}
        />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`relative z-10 max-h-full max-w-full select-none object-contain drop-shadow-[0_14px_20px_rgba(15,23,42,0.10)] ${imgClassName}`}
      />
    </div>
  );
}
