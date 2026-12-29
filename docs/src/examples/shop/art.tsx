import type React from 'react'
import type { ArtKind } from './data'

export interface ProductArtProps {
  kind: ArtKind
  hue?: string
  className?: string
}

const DEFAULT_HUES: Record<ArtKind, string> = {
  mug: '#4B72B0',
  lamp: '#D49449',
  notebook: '#4968A6',
  planter: '#4B8E69',
  candle: '#8C6BA8',
  tote: '#B49E80',
  pen: '#C29A49',
  clock: '#C39463',
  teapot: '#6F9290',
  tray: '#7D5C43',
  cushion: '#6380A6',
  diffuser: '#689A7F',
}

/**
 * 12 token-tinted geometric product illustrations.
 * All fills derive from `--sh-art-hue` mixed with `--vl-card` / `--vl-text`
 * via CSS classes in shop.css so every illustration adapts to light/dark mode.
 */
export function ProductArt({ kind, hue, className }: ProductArtProps) {
  const style = { '--sh-art-hue': hue ?? DEFAULT_HUES[kind] } as React.CSSProperties

  return (
    <svg
      className={className ? `sh-art ${className}` : 'sh-art'}
      style={style}
      viewBox="0 0 320 220"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect className="sh-art__bg" width="320" height="220" />
      <circle className="sh-art__blob" cx="268" cy="34" r="76" />
      <circle className="sh-art__blob" cx="44" cy="196" r="54" opacity="0.6" />

      {kind === 'mug' && (
        <g>
          <ellipse className="sh-art__shadow" cx="156" cy="182" rx="76" ry="12" />
          <path className="sh-art__deep-stroke" d="M214 96c28 0 32 46 0 50" strokeWidth="13" fill="none" strokeLinecap="round" />
          <path className="sh-art__main" d="M100 78h114v60c0 22-16 38-38 38h-38c-22 0-38-16-38-38V78Z" />
          <ellipse className="sh-art__deep" cx="157" cy="78" rx="57" ry="10" />
          <ellipse className="sh-art__ink" cx="157" cy="79" rx="46" ry="6" opacity="0.55" />
          <rect className="sh-art__paper" x="128" y="108" width="58" height="24" rx="7" />
          <path className="sh-art__steam" d="M140 58c-7-9 7-14 0-24M160 54c-7-9 7-14 0-24M180 58c-7-9 7-14 0-24" />
        </g>
      )}

      {kind === 'lamp' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="184" rx="68" ry="11" />
          <polygon className="sh-art__glow" points="118,96 202,96 232,174 88,174" />
          <rect className="sh-art__ink" x="155" y="92" width="10" height="84" rx="5" />
          <rect className="sh-art__deep" x="116" y="170" width="88" height="12" rx="6" />
          <circle className="sh-art__paper" cx="186" cy="176" r="3" />
          <path className="sh-art__main" d="M116 48h88l18 48H98l18-48Z" />
          <ellipse className="sh-art__light" cx="160" cy="96" rx="62" ry="7" />
        </g>
      )}

      {kind === 'notebook' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="186" rx="82" ry="10" />
          <rect className="sh-art__paper" x="108" y="38" width="114" height="142" rx="10" />
          <rect className="sh-art__main" x="98" y="34" width="112" height="144" rx="10" />
          <rect className="sh-art__deep" x="98" y="34" width="18" height="144" rx="6" />
          <rect className="sh-art__paper" x="132" y="64" width="58" height="30" rx="6" />
          <rect className="sh-art__deep" x="142" y="74" width="38" height="4" rx="2" opacity="0.65" />
          <rect className="sh-art__deep" x="142" y="83" width="24" height="3.5" rx="2" opacity="0.4" />
          <rect className="sh-art__light" x="192" y="34" width="6" height="144" opacity="0.7" />
        </g>
      )}

      {kind === 'planter' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="184" rx="64" ry="11" />
          <path className="sh-art__main" d="M160 118c-36-10-48-44-42-68 28 4 44 28 42 68Z" />
          <path className="sh-art__light" d="M160 118c32-12 44-46 36-74-26 10-40 38-36 74Z" />
          <path className="sh-art__deep" d="M160 118c-12-26-4-56 4-76 14 20 12 52-4 76Z" opacity="0.75" />
          <path className="sh-art__deep" d="M116 116h88l-11 60h-66l-11-60Z" />
          <rect className="sh-art__paper" x="110" y="110" width="100" height="13" rx="6.5" />
          <rect className="sh-art__ink" x="120" y="174" width="80" height="9" rx="4.5" opacity="0.65" />
        </g>
      )}

      {kind === 'candle' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="184" rx="64" ry="11" />
          <circle className="sh-art__glow" cx="160" cy="56" r="28" />
          <path className="sh-art__flame" d="M160 32c10 14 11 26 0 34-11-8-10-20 0-34Z" />
          <rect className="sh-art__ink" x="158.5" y="66" width="3" height="14" rx="1.5" />
          <rect className="sh-art__main" x="114" y="78" width="92" height="102" rx="14" />
          <ellipse className="sh-art__paper" cx="160" cy="82" rx="44" ry="8" />
          <rect className="sh-art__paper" x="130" y="114" width="60" height="36" rx="7" />
          <rect className="sh-art__deep" x="142" y="126" width="36" height="4.5" rx="2" opacity="0.7" />
          <rect className="sh-art__deep" x="148" y="136" width="24" height="3.5" rx="2" opacity="0.4" />
        </g>
      )}

      {kind === 'tote' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="188" rx="78" ry="10" />
          <path className="sh-art__deep-stroke" d="M132 84V56c0-15 12-24 28-24s28 9 28 24v28" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path className="sh-art__main" d="M98 82h124l-10 100a10 10 0 0 1-10 9H118a10 10 0 0 1-10-9L98 82Z" />
          <rect className="sh-art__deep" x="128" y="116" width="64" height="44" rx="8" opacity="0.45" />
          <rect className="sh-art__paper" x="144" y="96" width="32" height="8" rx="4" />
        </g>
      )}

      {kind === 'pen' && (
        <g>
          <ellipse className="sh-art__shadow" cx="164" cy="176" rx="84" ry="10" />
          <g transform="rotate(-24 160 112)">
            <rect className="sh-art__main" x="62" y="98" width="150" height="24" rx="11" />
            <rect className="sh-art__deep" x="134" y="98" width="16" height="24" />
            <path className="sh-art__ink" d="M212 100 250 110 212 120Z" />
            <path className="sh-art__paper" d="M226 107h16v6h-16z" opacity="0.7" />
            <rect className="sh-art__light" x="82" y="92" width="54" height="6" rx="3" />
          </g>
        </g>
      )}

      {kind === 'clock' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="184" rx="62" ry="10" />
          <rect className="sh-art__deep" x="146" y="34" width="28" height="10" rx="5" />
          <circle className="sh-art__main" cx="160" cy="116" r="68" />
          <circle className="sh-art__paper" cx="160" cy="116" r="54" />
          <path className="sh-art__ink-stroke" d="M160 72v8M160 152v8M116 116h8M196 116h8" strokeWidth="3.5" strokeLinecap="round" />
          <path className="sh-art__ink-stroke" d="M160 116V84M160 116l24 14" strokeWidth="4.5" strokeLinecap="round" />
          <circle className="sh-art__deep" cx="160" cy="116" r="5.5" />
        </g>
      )}

      {kind === 'teapot' && (
        <g>
          <ellipse className="sh-art__shadow" cx="154" cy="182" rx="74" ry="11" />
          <path className="sh-art__deep-stroke" d="M104 114c-18-6-26-18-32-30" strokeWidth="14" fill="none" strokeLinecap="round" />
          <rect className="sh-art__ink" x="196" y="106" width="58" height="14" rx="7" transform="rotate(-12 196 106)" />
          <ellipse className="sh-art__main" cx="152" cy="134" rx="58" ry="44" />
          <ellipse className="sh-art__deep" cx="152" cy="96" rx="34" ry="11" />
          <circle className="sh-art__paper" cx="152" cy="82" r="9" />
          <ellipse className="sh-art__light" cx="136" cy="126" rx="14" ry="20" opacity="0.45" />
        </g>
      )}

      {kind === 'tray' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="166" rx="108" ry="16" />
          <rect className="sh-art__deep" x="48" y="96" width="224" height="64" rx="22" />
          <rect className="sh-art__main" x="48" y="84" width="224" height="62" rx="22" />
          <rect className="sh-art__light" x="62" y="95" width="196" height="40" rx="14" />
          <rect className="sh-art__paper" x="80" y="106" width="84" height="14" rx="7" />
          <circle className="sh-art__ink" cx="212" cy="115" r="14" opacity="0.7" />
          <circle className="sh-art__paper" cx="212" cy="115" r="7" />
        </g>
      )}

      {kind === 'cushion' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="186" rx="76" ry="11" />
          <rect className="sh-art__main" x="92" y="42" width="136" height="136" rx="26" />
          <path className="sh-art__light" d="M92 98h136v54a26 26 0 0 1-26 26H118a26 26 0 0 1-26-26V98Z" opacity="0.65" />
          <rect className="sh-art__paper" x="92" y="102" width="136" height="14" />
          <circle className="sh-art__deep" cx="160" cy="109" r="9" />
        </g>
      )}

      {kind === 'diffuser' && (
        <g>
          <ellipse className="sh-art__shadow" cx="160" cy="186" rx="56" ry="10" />
          <path className="sh-art__ink-stroke" d="M154 96 130 34M160 96V28M166 96l24-60M157 96l-12-56M163 96l14-54" strokeWidth="3.5" strokeLinecap="round" />
          <rect className="sh-art__deep" x="144" y="82" width="32" height="18" rx="6" />
          <path className="sh-art__main" d="M122 108c0-10 8-16 18-16h40c10 0 18 6 18 16v58c0 12-10 18-22 18h-32c-12 0-22-6-22-18v-58Z" />
          <rect className="sh-art__paper" x="134" y="122" width="52" height="36" rx="7" />
          <rect className="sh-art__deep" x="144" y="134" width="32" height="4" rx="2" opacity="0.65" />
          <rect className="sh-art__deep" x="148" y="144" width="24" height="3.5" rx="2" opacity="0.4" />
        </g>
      )}
    </svg>
  )
}

/** Hero editorial still-life illustration: desk lamp, ceramic mug, notebook & botanical stem */
export function HeroStillLifeArt() {
  return (
    <svg className="sh-hero-art" viewBox="0 0 420 260" aria-hidden="true">
      <circle className="sh-hero-art__halo" cx="276" cy="112" r="96" />
      <circle className="sh-hero-art__halo-sm" cx="118" cy="176" r="56" />
      <rect className="sh-hero-art__table" x="28" y="202" width="364" height="12" rx="6" />

      {/* Lamp */}
      <polygon className="sh-hero-art__glow" points="236,104 316,104 344,202 208,202" />
      <rect className="sh-hero-art__ink" x="272" y="98" width="8" height="98" rx="4" />
      <rect className="sh-hero-art__deep" x="238" y="192" width="76" height="10" rx="5" />
      <path className="sh-hero-art__accent" d="M238 56h76l16 48H222l16-48Z" />

      {/* Notebook stack */}
      <rect className="sh-hero-art__paper" x="62" y="168" width="114" height="16" rx="5" />
      <rect className="sh-hero-art__soft" x="56" y="184" width="126" height="18" rx="6" />

      {/* Ceramic mug on notebook */}
      <path className="sh-hero-art__deep-stroke" d="M142 132c16 0 18 24 0 26" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path className="sh-hero-art__accent-soft" d="M88 122h56v32c0 10-8 16-18 16h-20c-10 0-18-6-18-16v-32Z" />
      <path className="sh-hero-art__steam" d="M108 112c-5-7 5-11 0-18M124 110c-5-7 5-11 0-18" />

      {/* Small planter */}
      <path className="sh-hero-art__leaf" d="M352 152c-20-6-26-24-22-38 15 3 24 16 22 38Z" />
      <path className="sh-hero-art__leaf2" d="M352 152c16-8 24-26 18-42-14 6-20 22-18 42Z" />
      <path className="sh-hero-art__deep" d="M328 152h48l-6 50h-36l-6-50Z" />
    </svg>
  )
}
