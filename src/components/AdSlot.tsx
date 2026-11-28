'use client';

import { useEffect, useRef } from 'react';

type Props = {
  slot: string;
  format?: 'auto' | 'horizontal' | 'rectangle' | 'vertical';
  className?: string;
  label?: string;
};

/**
 * Google AdSense display unit.
 * Renders a labelled placeholder when NEXT_PUBLIC_ADSENSE_CLIENT is unset,
 * so the layout is identical before and after approval.
 */
export default function AdSlot({ slot, format = 'auto', className = '', label }: Props) {
  const ref = useRef<HTMLModElement>(null);
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (!client) return;
    try {
      // @ts-expect-error — adsbygoogle is injected by the AdSense script
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* AdSense not loaded yet — safe to ignore */
    }
  }, [client]);

  if (!client) {
    return (
      <div className={`ad-placeholder ${className}`} aria-hidden="true">
        {label || 'Advertisement'}
      </div>
    );
  }

  return (
    <div className={className}>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
