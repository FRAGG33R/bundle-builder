import type { SVGProps } from 'react';

/* 12px control glyphs from the Figma "12/*" components. They inherit `currentColor`. */

type IconProps = SVGProps<SVGSVGElement>;

export function MinusIcon(props: IconProps) {
  return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false" {...props}>
      <rect x={2} y={5.25} width={8} height={1.5} rx={0.75} fill="currentColor" />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false" {...props}>
      <rect x={2} y={5.25} width={8} height={1.5} rx={0.75} fill="currentColor" />
      <rect x={5.25} y={2} width={1.5} height={8} rx={0.75} fill="currentColor" />
    </svg>
  );
}

export function CaretIcon(props: IconProps) {
  return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M5.6 2.45a.5.5 0 0 1 .8 0l4.3 5.7a.5.5 0 0 1-.4.85H1.7a.5.5 0 0 1-.4-.85l4.3-5.7Z" fill="currentColor" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

/** Check mark drawn with a stroke so it can animate in (see OrderPlaced). */
export function CheckIcon(props: IconProps) {
  return (
    <svg width={28} height={28} viewBox="0 0 28 28" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M7 14.5l4.5 4.5L21 9.5"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
      />
    </svg>
  );
}
