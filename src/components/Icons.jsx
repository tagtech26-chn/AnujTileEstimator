import {
  House, Sofa, ChartNoAxesColumn, Car, Sun, Fence, CookingPot, ShowerHead, Toilet,
} from 'lucide-react';

/** Simple stair-case glyph (lucide has no "stairs" icon) */
export function StairsIcon({ size = 24, strokeWidth = 1.6, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d="M3 21h4v-4h4v-4h4V9h4V4" />
      <path d="M3 21h18" />
    </svg>
  );
}

/** Diamond tile mark used as the brand logo */
export function BrandMark({ size = 44 }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(45 32 32)">
        <rect x="16" y="16" width="15" height="15" fill="#d8d1c6" />
        <rect x="33" y="16" width="15" height="15" fill="#8d877d" />
        <rect x="16" y="33" width="15" height="15" fill="#8d877d" />
        <rect x="33" y="33" width="15" height="15" fill="#f1eee9" />
      </g>
    </svg>
  );
}

const MAP = {
  room: House, hall: Sofa, elevation: ChartNoAxesColumn, parking: Car, terrace: Sun,
  balcony: Fence, kitchen: CookingPot, bathroom: ShowerHead, bathroom_floor: Toilet, steps: StairsIcon,
};

export function AreaIcon({ areaKey, size = 26, strokeWidth = 1.5 }) {
  const Cmp = MAP[areaKey] || House;
  return <Cmp size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
