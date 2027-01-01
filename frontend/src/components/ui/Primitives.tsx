import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { TechIcon } from './TechIcon';

export function BrandLogo({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        fill="var(--u-surface-2)"
        stroke="var(--u-rule-strong)"
        strokeWidth="1.2"
      />
      <path d="M14 6.5L21.5 10.2L14 13.9L6.5 10.2L14 6.5Z" fill="#10E896" />
      <path
        d="M8.5 13.4V17.4C8.5 19.6 11 21 14 21C17 21 19.5 19.6 19.5 17.4V13.4L14 16.1L8.5 13.4Z"
        fill="var(--u-ink)"
        fillOpacity="0.9"
      />
      <circle cx="21" cy="19.5" r="2" fill="#3B82F6" />
    </svg>
  );
}

export function LiveDot({
  color = 'var(--u-emerald)',
  size = 7,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size + 4, height: size + 4 }}
    >
      <span
        style={{ backgroundColor: color, width: size, height: size }}
        className="absolute inline-flex animate-ping rounded-full opacity-55"
      />
      <span
        style={{ backgroundColor: color, width: size, height: size }}
        className="relative inline-flex rounded-full"
      />
    </span>
  );
}

type BadgeTone = 'emerald' | 'amber' | 'rose' | 'neutral' | 'ink' | 'blue';

export function StatusBadge({
  label,
  tone = 'neutral',
  dot = false,
  pulse = false,
}: {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  pulse?: boolean;
}) {
  const styleMap: Record<BadgeTone, React.CSSProperties> = {
    emerald: {
      backgroundColor: 'var(--u-emerald-soft)',
      color: 'var(--u-emerald)',
      borderColor: 'rgba(16, 232, 150, 0.22)',
    },
    amber: {
      backgroundColor: 'var(--u-amber-soft)',
      color: 'var(--u-amber)',
      borderColor: 'rgba(245, 158, 11, 0.24)',
    },
    rose: {
      backgroundColor: 'var(--u-rose-soft)',
      color: 'var(--u-rose)',
      borderColor: 'rgba(244, 63, 94, 0.24)',
    },
    blue: {
      backgroundColor: 'var(--u-accent-soft)',
      color: 'var(--u-accent)',
      borderColor: 'rgba(59, 130, 246, 0.24)',
    },
    neutral: {
      backgroundColor: 'var(--u-surface-2)',
      color: 'var(--u-muted)',
      borderColor: 'var(--u-rule)',
    },
    ink: {
      backgroundColor: 'var(--u-primary)',
      color: 'var(--u-primary-fg)',
      borderColor: 'var(--u-primary)',
    },
  };

  const dotColor: Record<BadgeTone, string> = {
    emerald: 'var(--u-emerald)',
    amber: 'var(--u-amber)',
    rose: 'var(--u-rose)',
    blue: 'var(--u-accent)',
    neutral: 'var(--u-faint)',
    ink: 'var(--u-primary-fg)',
  };

  return (
    <span
      style={styleMap[tone]}
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-4 tracking-[-0.01em]"
    >
      {dot &&
        (pulse ? (
          <LiveDot color={dotColor[tone]} size={5} />
        ) : (
          <span
            style={{ backgroundColor: dotColor[tone] }}
            className="h-1.5 w-1.5 rounded-full"
          />
        ))}
      {label}
    </span>
  );
}

export function SkillChip({
  label,
  active = false,
  onClick,
  size = 'sm',
  showIcon = true,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  size?: 'xs' | 'sm';
  showIcon?: boolean;
}) {
  const pad =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px] leading-4 gap-1.5'
      : 'px-2.5 py-1 text-[11.5px] leading-4 gap-1.5';

  const baseStyle: React.CSSProperties = active
    ? {
        backgroundColor: 'var(--u-emerald-soft)',
        color: 'var(--u-emerald)',
        borderColor: 'var(--u-emerald)',
      }
    : {
        backgroundColor: 'var(--u-surface-2)',
        color: 'var(--u-ink-2)',
        borderColor: 'var(--u-rule)',
      };

  const iconEl = showIcon ? <TechIcon name={label} size={size === 'xs' ? 11 : 13} /> : null;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={baseStyle}
        className={`inline-flex items-center rounded-md border font-mono transition-all hover:border-[var(--u-rule-strong)] active:scale-[0.98] ${pad}`}
      >
        {iconEl}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span
      style={baseStyle}
      className={`inline-flex items-center rounded-md border font-mono ${pad}`}
    >
      {iconEl}
      <span>{label}</span>
    </span>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{
        backgroundColor: checked ? 'var(--u-emerald)' : 'var(--u-surface-3)',
        borderColor: checked ? 'var(--u-emerald)' : 'var(--u-rule-strong)',
      }}
      className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus:outline-none"
    >
      <span
        className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
          checked ? 'translate-x-[17px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

export function SlideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        style={{
          backgroundColor: 'var(--u-surface)',
          borderColor: 'var(--u-rule-strong)',
          color: 'var(--u-ink)',
        }}
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-[580px] flex-col border-l shadow-2xl"
      >
        <div
          style={{ borderColor: 'var(--u-rule)' }}
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
        >
          <div className="min-w-0">
            {subtitle && (
              <div
                style={{ color: 'var(--u-emerald)' }}
                className="mb-1 font-mono text-[11.5px] font-medium"
              >
                {subtitle}
              </div>
            )}
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            style={{ color: 'var(--u-muted)', borderColor: 'var(--u-rule)' }}
            className="rounded-md border p-1.5 transition-colors hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div
            style={{
              borderColor: 'var(--u-rule)',
              backgroundColor: 'var(--u-surface-2)',
            }}
            className="border-t px-6 py-3.5"
          >
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}

export function MetricsStrip({
  items,
}: {
  items: {
    label: string;
    value: string | number;
    sub?: string;
    tone?: 'blue' | 'emerald' | 'neutral';
    pulse?: boolean;
  }[];
}) {
  return (
    <div
      style={{
        backgroundColor: 'var(--u-surface)',
        borderColor: 'var(--u-rule)',
      }}
      className="precision-panel grid grid-cols-2 divide-x divide-y overflow-hidden rounded-xl sm:grid-cols-4 sm:divide-y-0"
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{ borderColor: 'var(--u-rule)' }}
          className="px-4 py-3"
        >
          <div
            style={{ color: 'var(--u-muted)' }}
            className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.06em] uppercase"
          >
            {item.pulse && (
              <LiveDot
                color={
                  item.tone === 'blue' ? 'var(--u-accent)' : 'var(--u-emerald)'
                }
                size={5}
              />
            )}
            {item.label}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display tabular-nums text-[22px] font-bold tracking-[-0.03em]">
              {item.value}
            </span>
            {item.sub && (
              <span
                style={{
                  color:
                    item.tone === 'emerald'
                      ? 'var(--u-emerald)'
                      : item.tone === 'blue'
                        ? 'var(--u-accent)'
                        : 'var(--u-faint)',
                }}
                className="font-mono text-[11px] font-medium"
              >
                {item.sub}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer
      style={{
        backgroundColor: 'var(--u-surface)',
        borderColor: 'var(--u-rule)',
        color: 'var(--u-muted)',
      }}
      className="mt-10 w-full border-t"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-4 px-4 py-7 sm:flex-row sm:items-center lg:px-7">
        <div className="max-w-xl space-y-1.5">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={22} />
            <span
              style={{ color: 'var(--u-ink)' }}
              className="font-display text-[15px] font-semibold tracking-[-0.02em]"
            >
              BeforeGrad
            </span>
            <span
              style={{
                backgroundColor: 'var(--u-surface-2)',
                borderColor: 'var(--u-rule)',
                color: 'var(--u-emerald)',
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px]"
            >
              <LiveDot color="var(--u-emerald)" size={5} />
              v2.0 telemetry
            </span>
          </div>
          <p className="text-[12.5px] leading-relaxed">
            Build real projects before you graduate — discover scoped open-source issues, form privacy-first student teams, and verify merged GitHub pull requests.
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 sm:items-end">
          <div className="flex items-center gap-1.5 text-[13px]">
            <span>Crafted with</span>
            <span aria-label="love" className="text-[14px] text-[#f43f5e]">
              ♥
            </span>
            <span>by</span>
            <span style={{ color: 'var(--u-ink)' }} className="font-semibold">
              Ansh and Sonaly
            </span>
          </div>
          <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
            Private by default · Cryptographic GitHub merge proof
          </span>
        </div>
      </div>
    </footer>
  );
}
