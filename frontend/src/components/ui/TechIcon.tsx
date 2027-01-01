interface TechIconProps {
  name: string;
  size?: number;
  className?: string;
}

const ICON_MAP: Record<string, { src: string; monoWhite?: boolean }> = {
  react: { src: '/assets/icons/react.svg' },
  'react native': { src: '/assets/icons/react.svg' },
  typescript: { src: '/assets/icons/typescript.svg' },
  python: { src: '/assets/icons/python.svg' },
  postgresql: { src: '/assets/icons/postgresql.svg' },
  sql: { src: '/assets/icons/postgresql.svg' },
  fastapi: { src: '/assets/icons/fastapi.svg' },
  'node.js': { src: '/assets/icons/nodejs.svg' },
  'next.js': { src: '/assets/icons/nextjs.svg', monoWhite: true },
  figma: { src: '/assets/icons/figma.svg' },
  playwright: { src: '/assets/icons/playwright.svg' },
  pytest: { src: '/assets/icons/pytest.svg' },
  tailwind: { src: '/assets/icons/tailwind.svg' },
  css: { src: '/assets/icons/css.svg' },
  docs: { src: '/assets/icons/docs.svg', monoWhite: true },
  github: { src: '/assets/icons/github.svg', monoWhite: true },
  google: { src: '/assets/icons/google.svg' },
  langchain: { src: '/assets/icons/langchain.svg' },
  langgraph: { src: '/assets/icons/langchain.svg' },
  git: { src: '/assets/icons/git.svg' },
};

export function TechIcon({ name, size = 13, className = '' }: TechIconProps) {
  const entry = ICON_MAP[name.trim().toLowerCase()];
  if (!entry) return null;

  return (
    <img
      src={entry.src}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`shrink-0 object-contain ${entry.monoWhite ? 'theme-mono-icon' : ''} ${className}`}
    />
  );
}

const AVATAR_MAP: Record<string, string> = {
  'mira rao': '/assets/images/avatar-mira.jpg',
  'ari shah': '/assets/images/avatar-ari.jpg',
  'nina das': '/assets/images/avatar-nina.jpg',
};

const FALLBACK_COLORS = ['#2563EB', '#059669', '#7C3AED', '#D97706', '#0F766E'];

export function PersonAvatar({
  name,
  size = 32,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const photo = AVATAR_MAP[name.trim().toLowerCase()];
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size, borderColor: 'var(--u-rule-strong)' }}
        className={`shrink-0 rounded-full border object-cover ${className}`}
      />
    );
  }

  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const colorIdx =
    name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    FALLBACK_COLORS.length;

  return (
    <span
      title={name}
      style={{
        width: size,
        height: size,
        backgroundColor: FALLBACK_COLORS[colorIdx],
        borderColor: 'var(--u-surface)',
        fontSize: Math.max(9, Math.round(size * 0.36)),
      }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold text-white ${className}`}
    >
      {initials}
    </span>
  );
}
