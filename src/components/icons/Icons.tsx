import type { SVGProps } from 'react';
import type { GameId } from '../../types/game';

interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

function BaseIcon({ size = 18, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </BaseIcon>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </BaseIcon>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </BaseIcon>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c0-2.9 2.4-5 5.5-5s5.5 2.1 5.5 5" />
      <circle cx="16.5" cy="9.2" r="2.5" />
      <path d="M16.5 14c2.3 0 4 1.6 4 4.2" />
    </BaseIcon>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h10" />
      <path d="M18 7h2" />
      <circle cx="16" cy="7" r="2" />
      <path d="M4 17h4" />
      <path d="M12 17h8" />
      <circle cx="10" cy="17" r="2" />
    </BaseIcon>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4.5" />
      <circle cx="12" cy="8" r="0.6" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function VolumeOnIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      <path d="M15.5 8.8a4.8 4.8 0 0 1 0 6.4" />
      <path d="M18.4 6.2a8.5 8.5 0 0 1 0 11.6" />
    </BaseIcon>
  );
}

export function VolumeOffIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      <path d="m16 9 5 6" />
      <path d="m21 9-5 6" />
    </BaseIcon>
  );
}

export function VibrateIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="7" y="4" width="10" height="16" rx="2.2" />
      <path d="M3.5 8.5v7" />
      <path d="M20.5 8.5v7" />
      <path d="M11 17h2" />
    </BaseIcon>
  );
}

export function ReceiptIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.5 8.5h7" />
      <path d="M8.5 12.5h7" />
      <path d="M8.5 16.5h4" />
    </BaseIcon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </BaseIcon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16" />
      <path d="M9.5 7V4.5h5V7" />
      <path d="M6.5 7l1 13h9l1-13" />
    </BaseIcon>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m15.5 5.5 3 3" />
      <path d="M5 19h4l10-10-4-4L5 15v4Z" />
    </BaseIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </BaseIcon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </BaseIcon>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m6 15 6-6 6 6" />
    </BaseIcon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </BaseIcon>
  );
}

export function DiceIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="9" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="15" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="15" r="1" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}

export function DrinkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 4h12l-1.5 15a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8L6 4Z" />
      <path d="M7 9h10" />
    </BaseIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="5" y="11" width="14" height="9.5" rx="2.2" />
      <path d="M8 11V7.8a4 4 0 0 1 8 0V11" />
    </BaseIcon>
  );
}

export function PointerIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 4v11.5l3.2-2.6 2.1 4.6 2.1-1-2.1-4.5 4.2-.3L7 4Z" />
    </BaseIcon>
  );
}

export function BombIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="11" cy="14" r="6.5" />
      <path d="M15.6 9.4 18 7" />
      <path d="M18 4v2" />
      <path d="M21 7h-2" />
      <path d="m19.8 5.2-1 1" />
    </BaseIcon>
  );
}

export function SpyIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 13h18" />
      <path d="m6 13 2.2-6.5h7.6L18 13" />
      <circle cx="8.8" cy="17.2" r="2.1" />
      <circle cx="15.2" cy="17.2" r="2.1" />
      <path d="M10.9 17.2h2.2" />
    </BaseIcon>
  );
}

export function BanIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m6.2 6.2 11.6 11.6" />
    </BaseIcon>
  );
}

export function MaskIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 9.5C4 7.5 7.5 6 12 6s8 1.5 8 3.5c0 4-3 7-8 7s-8-3-8-7Z" />
      <circle cx="9" cy="11" r="1.3" />
      <circle cx="15" cy="11" r="1.3" />
    </BaseIcon>
  );
}

export function HandIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 13V6.5a1.2 1.2 0 0 1 2.4 0V11" />
      <path d="M10.4 11V5.2a1.2 1.2 0 0 1 2.4 0V11" />
      <path d="M12.8 11V6.2a1.2 1.2 0 0 1 2.4 0V12" />
      <path d="M15.2 12V8.8a1.2 1.2 0 0 1 2.4 0V15a5.5 5.5 0 0 1-5.5 5.5h-.8a5.5 5.5 0 0 1-5.3-4l-1.3-4.2a1.2 1.2 0 0 1 2.2-.9L8 13" />
    </BaseIcon>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3.5c1.5 2.4 4.8 4.8 4.8 9a4.8 4.8 0 0 1-9.6 0c0-2.1 1-4.1 2.1-5.4.1 1.4.9 2.3 1.9 2.6-.3-2.2.2-4.3.8-6.2Z" />
    </BaseIcon>
  );
}

export function WordsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9.5" cy="12" r="5" />
      <circle cx="14.5" cy="12" r="5" />
    </BaseIcon>
  );
}

export function GameIcon({ gameId, size = 18 }: { gameId: GameId; size?: number }) {
  switch (gameId) {
    case 'kim-daha-olasidir':
      return <PointerIcon size={size} />;
    case 'kategori-bombasi':
      return <BombIcon size={size} />;
    case 'casus':
      return <SpyIcon size={size} />;
    case 'yasakli-kelime':
      return <BanIcon size={size} />;
    case 'iki-dogru-bir-yalan':
      return <MaskIcon size={size} />;
    case 'ben-hic-yapmadim':
      return <HandIcon size={size} />;
    case 'dogruluk-cesaret':
      return <FlameIcon size={size} />;
    case 'yakin-kelime':
      return <WordsIcon size={size} />;
  }
}
