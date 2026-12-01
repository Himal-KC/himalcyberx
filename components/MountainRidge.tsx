interface MountainRidgeProps {
  className?: string;
}

/**
 * Himalayan ridge line used as the HimalCyberX signature divider.
 * Two layered peaks: a soft filled back range and a crisp front ridge
 * with a gradient stroke that shifts from violet to mint.
 */
export function MountainRidge({ className }: MountainRidgeProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hcx-ridge-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9D8CFF" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#9D8CFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hcx-ridge-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9D8CFF" stopOpacity="0" />
          <stop offset="20%" stopColor="#9D8CFF" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#4FE3C1" stopOpacity="0.45" />
          <stop offset="85%" stopColor="#9D8CFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#9D8CFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 120 L0 96 L110 70 L190 84 L300 40 L380 66 L470 52 L560 78 L660 22 L740 58 L820 44 L910 72 L1010 30 L1090 62 L1180 50 L1270 80 L1360 60 L1440 88 L1440 120 Z"
        fill="url(#hcx-ridge-fill)"
      />
      <path
        d="M0 104 L120 82 L200 94 L310 56 L390 80 L480 66 L570 90 L670 36 L750 72 L830 58 L920 86 L1020 44 L1100 76 L1190 64 L1280 92 L1370 74 L1440 98"
        stroke="url(#hcx-ridge-stroke)"
        strokeWidth="1.25"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
