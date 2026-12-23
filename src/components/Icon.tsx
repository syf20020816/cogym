import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export const IconHome = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
    <path d="M9 21v-6h6v6" />
  </svg>
);

export const IconDumbbell = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11" />
  </svg>
);

export const IconLibrary = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M8 4v16M12 4v16" />
  </svg>
);

export const IconUsers = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20c.5-3.4 2.7-5 5.5-5s5 1.6 5.5 5" />
    <path d="M15.5 5.5a3 3 0 0 1 0 5.6M17.5 15.5c1.7.7 2.7 2.2 3 4.5" />
  </svg>
);

export const IconChart = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 20V4" />
    <path d="M4 20h16" />
    <path d="M8 16v-5M12 16V8M16 16v-7" />
  </svg>
);

export const IconScan = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
    <path d="M7 12h10" />
  </svg>
);

export const IconPlus = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconMinus = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M5 12h14" />
  </svg>
);

export const IconCheck = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export const IconX = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IconTimer = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2.5M9 2h6" />
  </svg>
);

export const IconHeart = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 20s-7-4.6-9.2-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.2 5c-2.2 4.4-9.2 9-9.2 9Z" />
  </svg>
);

export const IconSettings = ({ size = 20, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19 12a7 7 0 0 0-.14-1.4l2-1.55-2-3.46-2.35.94A7 7 0 0 0 14 5.1L13.7 2.6h-3.4L10 5.1a7 7 0 0 0-2.5 1.44l-2.36-.94-2 3.46 2 1.55a7 7 0 0 0 0 2.8l-2 1.54 2 3.46 2.36-.94a7 7 0 0 0 2.5 1.44l.3 2.5h3.4l.3-2.5a7 7 0 0 0 2.5-1.44l2.36.94 2-3.46-2-1.55A7 7 0 0 0 19 12Z" />
  </svg>
);

export const IconChevronRight = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);

export const IconArrowUp = ({ size = 16, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export const IconArrowDown = ({ size = 16, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 5v14M19 12l-7 7-7-7" />
  </svg>
);

export const IconTrash = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />
  </svg>
);

export const IconPencil = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 20h4l10.5-10.5a2.12 2.12 0 0 0-3-3L5 17v3Z" />
    <path d="m14.5 6.5 3 3" />
  </svg>
);

export const IconPlay = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M7 4.5v15l13-7.5L7 4.5Z" />
  </svg>
);

export const IconSignal = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M5 12.5a10 10 0 0 1 14 0M8 15.5a6 6 0 0 1 8 0" />
    <circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const IconMoon = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z" />
  </svg>
);

export const IconWeight = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="6" r="3" />
    <path d="M8.5 9h7l2 11h-11l2-11Z" />
  </svg>
);

export const IconExport = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 15V3M7 8l5-5 5 5" />
    <path d="M4 15v5h16v-5" />
  </svg>
);

export const IconImport = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 3v12M7 10l5 5 5-5" />
    <path d="M4 15v5h16v-5" />
  </svg>
);

export const IconKey = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="8" cy="15" r="4.5" />
    <path d="m11 12 9-9M17 5l3 3M14 8l3 3" />
  </svg>
);

export const IconInfo = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.5v.5" />
  </svg>
);

export const IconBell = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </svg>
);

export const IconGrip = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" strokeWidth="2.6" />
  </svg>
);

export const IconCamera = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13.5" r="3.5" />
  </svg>
);

export const IconZap = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
  </svg>
);

/** 肌群小图标（线稿，用于动作卡片） */
export function MuscleGlyph({ muscle, size = 44 }: { muscle: string; size?: number }) {
  const shapes: Record<string, JSX.Element> = {
    chest: <><path d="M12 8c-3-2-7-1-8 2-.8 2.4 1 5 4 6l4 2 4-2c3-1 4.8-3.6 4-6-1-3-5-4-8-2Z" /><path d="M12 8v10" /></>,
    back: <><path d="M12 5c-4 0-7 3-7 8v6h3l1-5h6l1 5h3v-6c0-5-3-8-7-8Z" /><path d="M9 10h6" /></>,
    shoulders: <><circle cx="7" cy="10" r="3.5" /><circle cx="17" cy="10" r="3.5" /><path d="M7 13.5V19M17 13.5V19" /></>,
    biceps: <><path d="M6 18V9a4 4 0 0 1 8 0c0 3-2 4-2 6l1 3" /><path d="M6 13h4" /></>,
    triceps: <><path d="M8 5v7c0 3 2 5 5 5h5" /><path d="M13 12h5" /></>,
    forearms: <><path d="M6 6v12M10 6v12M6 9l8 6" /></>,
    abs: <><rect x="7" y="4" width="10" height="16" rx="3" /><path d="M7 9.5h10M7 14.5h10M12 4v16" /></>,
    glutes: <><circle cx="8.5" cy="13" r="4.5" /><circle cx="15.5" cy="13" r="4.5" /><path d="M12 4v5" /></>,
    quads: <><path d="M9 4c3 1 5 3 5 7s-1 7-3 9h6V4H9Z" /></>,
    hamstrings: <><path d="M15 4c-3 1-5 3-5 7s1 7 3 9H7V4h8Z" /></>,
    calves: <><path d="M9 4h6l-1 8c0 3 1 5 2 8h-8c1-3 2-5 2-8L9 4Z" /></>,
    cardio: <><path d="M3 12h4l2-5 4 10 2-5h6" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {shapes[muscle] ?? shapes.cardio}
    </svg>
  );
}
