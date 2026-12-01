import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react';
import TracedSvg from '../components/TracedSvg';

// Designs that use a detailed traced SVG (public/art/<slug>.svg) instead of line art.
const TRACED = { panther: 'realistic-panther', dagger: 'dagger-and-rose', serpent: 'snake-strike', heart: 'sacred-heart', skull: 'memento-mori', peony: 'colored-peony', moth: 'deaths-head-moth', spider: 'spider-web', eye: 'all-seeing-eye', cheshire: 'cheshire-cat', lantern: 'serpent-lantern', key: 'skull-key', swallow: 'homebound', dragon: 'void-dragon', hand: 'open-palm' };

// Hand-built line-art flash. Strokes use currentColor so CSS can tint them.
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' };

const ART = {
  peony: (
    <g {...P}>
      <path d="M100 150c-30 0-48-18-48-40 0-14 10-22 20-22-6-14 4-30 20-28 4-12 20-16 28-6 10-8 26-2 26 12 14 0 22 14 16 26 10 4 14 18 6 28-6 18-34 30-68 30z" />
      <path d="M100 150c-12-12-14-30-4-44M100 150c14-10 20-28 12-46M84 108c8-6 22-6 30 2M78 88c10 4 18 12 22 22M126 88c-10 4-18 14-20 24" />
      <path d="M100 150v40M100 172c-18-2-30-14-34-28 16 2 28 12 34 28zM100 180c16-4 26-14 30-28-16 4-26 14-30 28z" />
      <circle cx="100" cy="112" r="3" fill="currentColor" />
    </g>
  ),
  dagger: (
    <g {...P}>
      <path d="M100 12l12 28v80H88V40z" />
      <path d="M100 12V120H88V40z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M62 120h76v10H62z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M62 125c-10 0-12-10-4-14M138 125c10 0 12-10 4-14" />
      <path d="M92 130h16l-2 34h-12z" />
      <path d="M93 138l14 4M93 146l14 4M94 154l12 4" strokeWidth="1.8" />
      <circle cx="100" cy="174" r="9" /><circle cx="100" cy="174" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M76 84c-4-22 14-30 24-22 10-8 28 0 24 22 0 16-12 24-24 24s-24-8-24-24z" />
      <path d="M100 72c-9 0-11 11-2 13 9 2 11-9 4-11M84 94c8 7 24 7 32 0M80 80c4 4 8 6 12 6M120 80c-4 4-8 6-12 6" strokeWidth="1.8" />
      <path d="M76 96c-16-4-26 4-28 14 14 2 24-4 28-14z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M124 96c16-4 26 4 28 14-14 2-24-4-28-14z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M74 140c-4 8-4 14 0 15 4-1 4-7 0-15zM128 146c-4 8-4 14 0 15 4-1 4-7 0-15zM120 170c-3 6-3 10 0 11 3-1 3-5 0-11z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
    </g>
  ),
  moth: (
    <g {...P}>
      {/* body */}
      <path d="M100 70c-7 0-9 10-9 22 0 22 4 50 9 62 5-12 9-40 9-62 0-12-2-22-9-22z" />
      <path d="M93 104h14M93 114h14M94 124h12M96 134h8" strokeWidth="1.8" />
      {/* skull marking on thorax */}
      <path d="M100 76c-5 0-7 4-7 8s2 6 4 7v3h6v-3c2-1 4-3 4-7s-2-8-7-8z" strokeWidth="1.8" />
      <circle cx="97.5" cy="83" r="1.3" fill="currentColor" /><circle cx="102.5" cy="83" r="1.3" fill="currentColor" />
      {/* forewings */}
      <path d="M92 84C74 62 44 52 18 58c4 8 8 14 14 18 18 12 40 18 60 22" />
      <path d="M108 84c18-22 48-32 74-26-4 8-8 14-14 18-18 12-40 18-60 22" />
      <path d="M92 90C70 78 48 70 28 68M108 90c22-12 44-20 64-22M90 96C70 92 52 86 40 78M110 96c20-4 38-10 50-18" strokeWidth="1.5" />
      <path d="M44 66c6 4 10 4 14 2M156 66c-6 4-10 4-14 2M60 74c4 3 8 3 12 1M140 74c-4 3-8 3-12 1" strokeWidth="1.5" />
      {/* hindwings */}
      <path d="M92 102c-20 2-40 10-46 26-4 12 6 20 18 16 14-4 24-18 30-34" />
      <path d="M108 102c20 2 40 10 46 26 4 12-6 20-18 16-14-4-24-18-30-34" />
      <path d="M60 128c6-8 16-14 28-18M140 128c-6-8-16-14-28-18" strokeWidth="1.5" />
      <circle cx="64" cy="130" r="6" fill="currentColor" stroke="currentColor" strokeWidth="1" /><circle cx="136" cy="130" r="6" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      {/* antennae */}
      <path d="M97 72c-4-12-12-20-22-24M103 72c4-12 12-20 22-24" />
      <path d="M78 50l-3-2M76 52l-3-1M122 50l3-2M124 52l3-1" strokeWidth="1.5" />
    </g>
  ),
  serpent: (
    <g {...P}>
      <path d="M124 78c-24 12-54 14-66 34-12 20 4 42 34 38 30-4 54 2 56 20 2 14-18 22-38 18" />
      <path d="M130 88c-20 12-48 12-58 28-8 16 2 28 22 24 32-4 62 4 64 28 2 22-26 32-50 28" />
      <path d="M110 188c-10-2-14 4-2 8" />
      <path d="M120 40c20-10 46-4 52 12l-22 8 26 6c-8 14-30 18-48 10-12-6-18-24-8-36z" />
      <path d="M136 48c4-4 10-2 10 2-4 4-8 4-10-2z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M152 58l4 12 4-11zM160 63l2 9 4-8z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M174 60l16-4 6-6M190 56l6 4" strokeWidth="1.8" />
      <path d="M124 46c8-4 18-4 26 0M118 60c10 2 18 0 26-4" strokeWidth="1.8" />
      <path d="M82 106l6 8M68 122l10 3M66 138l10-2M100 146l2-6M124 146v-6M146 158l8-2M146 176l10 4" strokeWidth="1.8" />
      <circle cx="94" cy="100" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" /><circle cx="70" cy="116" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" /><circle cx="72" cy="140" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" /><circle cx="112" cy="146" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" /><circle cx="150" cy="166" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" /><circle cx="138" cy="188" r="3" fill="currentColor" stroke="currentColor" strokeWidth="1" />
    </g>
  ),
  moon: (
    <g {...P}>
      <path d="M120 50a52 52 0 1 0 0 100 42 42 0 1 1 0-100z" />
      <path d="M140 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM150 120l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
      <circle cx="132" cy="98" r="1.5" fill="currentColor" />
    </g>
  ),
  fern: (
    <g {...P}>
      <path d="M100 186C96 140 100 80 118 24" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const y = 170 - i * 18, x = 99 + i * 2.2, w = 34 - i * 3.4;
        return (
          <g key={i}>
            <path d={`M${x} ${y}c-${w * 0.6}-4-${w}-14-${w}-22 ${w * 0.6} 0 ${w} 12 ${w} 22z`} />
            <path d={`M${x + 1} ${y - 4}c${w * 0.6}-4 ${w}-14 ${w}-22-${w * 0.6} 0-${w} 12-${w} 22z`} />
          </g>
        );
      })}
    </g>
  ),
  skull: (
    <g {...P}>
      <path d="M46 186L154 162M46 162L154 186" strokeWidth="7" />
      <circle cx="42" cy="188" r="6" /><circle cx="42" cy="160" r="6" /><circle cx="158" cy="160" r="6" /><circle cx="158" cy="188" r="6" />
      <path d="M100 28C58 28 40 58 44 92c2 16 10 26 18 30v24c0 8 6 12 14 12h48c8 0 14-4 14-12v-24c8-4 16-14 18-30 4-34-14-64-56-64z" />
      <path d="M70 86c-4 12 4 26 18 24 8-2 8-18 2-24-6-6-16-6-20 0z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M130 86c4 12-4 26-18 24-8-2-8-18-2-24 6-6 16-6 20 0z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M100 112l-9 18 9-4 9 4z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M74 140h52M84 132v24M94 134v24M106 134v24M116 132v24" />
      <path d="M100 28l-4 14 8 8-6 12M142 52l-10 8 4 10" strokeWidth="1.8" />
      <path d="M58 104l8 4M56 96l8 4M142 104l-8 4M144 96l-8 4M66 60c6-10 16-16 26-18" strokeWidth="1.8" />
    </g>
  ),
  swallow: (
    <g {...P}>
      <path d="M60 120c20-30 50-40 80-30-8 6-12 10-14 16 10 0 20 4 26 12-14 0-24 4-32 10l10 30c-12-6-20-14-26-24-12 6-28 8-44-14z" />
      <path d="M140 90c6-4 12-4 16 0-4 2-8 4-10 8" />
      <circle cx="138" cy="94" r="2.4" fill="currentColor" />
      <path d="M140 90c-8 6-12 10-14 16 10 0 20 4 26 12-14 0-24 4-32 10l10 30c-12-6-20-14-26-24 8-14 18-30 36-44z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M82 116c10-12 26-18 42-16M76 124c14 0 28-4 40-12" strokeWidth="1.8" />
      <path d="M90 140l-30 26M102 136l-18 40" />
    </g>
  ),
  rose: (
    <g {...P}>
      <path d="M100 58c-14 0-24 10-24 22 0 16 12 26 24 26s24-10 24-26c0-12-10-22-24-22z" />
      <path d="M100 70c-8 0-12 6-12 11 0 7 6 11 12 11s12-4 12-11" />
      <path d="M100 78c-3 0-5 2-5 4s2 4 5 4 5-2 5-4" />
      <path d="M76 80c-10 4-16 14-14 24 10 0 20-6 26-14M124 80c10 4 16 14 14 24-10 0-20-6-26-14" />
      <path d="M100 106v76" />
      <path d="M100 128c-14-8-30-6-38 4 12 8 28 6 38-4zM100 150c14-8 30-6 38 4-12 8-28 6-38-4z" />
      <path d="M66 132c12-1 24 0 34-4M134 154c-12-1-24 0-34-4" strokeWidth="1.5" />
      <path d="M100 166l-6-4M100 140l6-4M100 118l-5-3" />
    </g>
  ),
  eye: (
    <g {...P}>
      <path d="M30 100c22-30 50-44 70-44s48 14 70 44c-22 30-50 44-70 44s-48-14-70-44z" />
      <circle cx="100" cy="100" r="24" />
      <circle cx="100" cy="100" r="10" fill="currentColor" />
      <path d="M100 34v12M70 40l5 11M130 40l-5 11M44 56l9 9M156 56l-9 9" />
      <path d="M86 92c4-6 10-8 16-6" strokeWidth="1.8" />
      <path d="M100 144c-4 10-4 18 0 26 4-8 4-16 0-26z" />
      <path d="M82 152c-2 6 0 10 4 12M118 152c2 6 0 10-4 12" strokeWidth="1.6" />
    </g>
  ),
  wave: (
    <g {...P}>
      <circle cx="100" cy="100" r="72" />
      <path d="M32 120c14-2 22-12 30-26 10-18 30-28 48-20 14 6 16 24 4 30-10 4-18-4-14-12" />
      <path d="M30 136c20 0 34-8 46-20M44 150c24-2 40-10 54-24 14-14 34-18 50-10 8 4 14 12 16 20" />
      <path d="M60 162c22-4 38-12 52-24 12-10 28-12 40-4" />
      <path d="M128 58a10 10 0 1 1 0 20 10 10 0 1 1 0-20z" />
      <path d="M140 46l4-6M150 56l6-3M116 46l-3-6" strokeWidth="1.6" />
    </g>
  ),
  key: (
    <g {...P}>
      <circle cx="100" cy="52" r="22" />
      <circle cx="100" cy="52" r="10" />
      <path d="M88 34c4 4 20 4 24 0M88 70c4-4 20-4 24 0" strokeWidth="1.6" />
      <path d="M94 74v96h12V74" />
      <path d="M106 140h16v8h-8v10h8v8h-16" />
      <path d="M94 96h12M94 108h12" strokeWidth="1.6" />
      <path d="M78 52c-12-6-20 2-18 10M122 52c12-6 20 2 18 10" />
    </g>
  ),
  hand: (
    <g {...P}>
      <path d="M78 180V112c0-6-14-22-16-34-1-8 8-10 12-2l10 22V44c0-8 12-8 12 0v50-60c0-8 12-8 12 0v60-52c0-8 12-8 12 0v56-42c0-8 12-8 12 0v76c0 18-6 30-14 38v12" />
      <path d="M100 118c-8 0-12 6-12 12 0 8 12 14 12 20 0-6 12-12 12-20 0-6-4-12-12-12z" />
      <circle cx="100" cy="128" r="2" fill="currentColor" />
      <path d="M86 160h28" strokeWidth="1.6" />
    </g>
  ),
  panther: (
    <g {...P}>
      <path d="M60 70l12-30 20 20h16l20-20 12 30c10 20 8 46-4 60l-16 30H80l-16-30c-12-14-14-40-4-60z" />
      <path d="M70 50l6-6 10 14zM130 50l-6-6-10 14z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M60 70c-6 20-4 42 4 60l6-10c-6-16-6-32-2-44zM140 70c6 20 4 42-4 60l-6-10c6-16 6-32 2-44z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M70 82l24 14M130 82l-24 14" strokeWidth="4.5" />
      <path d="M76 92l18 6-14 4zM124 92l-18 6 14 4z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M90 112h20l-10 12z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M100 124v8M100 132c-8 6-18 4-22-4M100 132c8 6 18 4 22-4" />
      <path d="M82 140c8 18 28 18 36 0-8 6-28 6-36 0z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M80 138c8 22 32 22 40 0" />
      <path d="M86 142l4 14 4-13zM114 142l-4 14-4-13z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M84 128l-14-2M82 124l-14-6M116 128l14-2M118 124l14-6" strokeWidth="1.5" />
      <path d="M92 60c2 10 2 20 8 26 6-6 6-16 8-26" strokeWidth="1.8" />
    </g>
  ),
  heart: (
    <g {...P}>
      <path d="M100 70c-12-20-44-16-44 14 0 28 28 48 44 72 16-24 44-44 44-72 0-30-32-34-44-14z" />
      <path d="M100 156c16-24 44-44 44-72-8 24-26 42-44 60z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M92 60c-6-12 2-20 0-30 10 8 18 14 12 26M100 40c4-10 12-10 10-20M108 58c4-8 12-10 12-18" />
      <path d="M58 92c22 12 62 12 84 0M60 100c22 12 58 12 80 0" strokeWidth="1.8" />
      <path d="M70 96l-4 8M84 100l-2 8M100 102v8M116 100l2 8M130 96l4 8" strokeWidth="1.8" />
      <path d="M150 34l6 6-96 96-6-6z" />
      <path d="M153 37l3 3-96 96-3-3z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M56 118l16 16" strokeWidth="5" />
      <path d="M54 134l-14 14" strokeWidth="6" />
      <circle cx="36" cy="152" r="6" />
      <path d="M100 160c-3 6-3 10 0 11 3-1 3-5 0-11zM112 150c-3 6-3 10 0 11 3-1 3-5 0-11z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
    </g>
  ),
  spider: (
    <g {...P}>
      <path d="M30 30L180 40M30 30L170 110M30 30L120 170M30 30L40 180" />
      <path d="M75 33Q64 40 69 52Q56 55 54 68Q41 64 33 75 M115 36Q95 50 104 72Q79 77 76 102Q51 94 36 115 M155 38Q126 59 139 92Q102 99 98 135Q61 124 38 155 M190 41Q152 67 169 109Q122 118 117 165Q70 151 41 190" strokeWidth="2" />
      <path d="M138 96v28" strokeWidth="1.5" />
      <circle cx="138" cy="128" r="5" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="138" cy="144" rx="9" ry="12" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M131 138l-14-10-6 8M130 144l-16-2-4 10M131 150l-12 8 0 10M133 155l-6 12M145 138l14-10 6 8M146 144l16-2 4 10M145 150l12 8 0 10M143 155l6 12" strokeWidth="2.4" />
    </g>
  ),
  wolf: (
    <g {...P} transform="translate(12 -4) scale(.88)">
      <g>
        {/* ear */}
        <path d="M66 66L46 14l38 32" />
        <path d="M60 52l-8-24 20 18z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
        <path d="M56 40l6 4M54 34l4 4" strokeWidth="1.5" />
        {/* outer fur ruff */}
        <path d="M66 66C56 80 48 92 42 104l10-2-16 18 12 1-14 18 15-2-6 18 14-5 1 17 12-8 7 16 8-11 9 13" />
        {/* brow */}
        <path d="M64 80l30 12" strokeWidth="4.6" />
        <path d="M70 76c6-2 14 0 20 4" strokeWidth="1.5" />
        {/* eye */}
        <path d="M70 98c6-7 17-7 24 1-7 5-17 5-24-1z" />
        <circle cx="83" cy="97.5" r="4.2" fill="currentColor" stroke="currentColor" strokeWidth="1" />
        <path d="M94 99l4 9" strokeWidth="1.8" />
        {/* snout + mouth */}
        <path d="M96 94c-2 16-4 30-8 42" />
        <path d="M100 156c-6 6-14 7-21 1" />
        <path d="M86 150c-6 2-12 0-16-4" strokeWidth="1.5" />
        {/* fur strokes */}
        <path d="M84 50c2 8 4 14 4 22M74 58c4 6 6 14 4 22M58 100c6 6 9 14 9 24M50 120c7 6 9 16 7 26M70 134c4 8 5 16 3 24M78 108c4 6 6 14 4 22M62 150c4 6 5 12 3 18" strokeWidth="1.6" />
        <path d="M44 110l8 3M40 128l9 2M42 146l9-1" strokeWidth="1.4" />
        {/* side knot */}
        <path d="M34 172c-12 2-14 18-4 23 10 5 20-5 14-14-6-8-18-2-15 7 2 6 10 7 13 2" />
        <path d="M44 176c6-6 14-6 18 2" strokeWidth="1.8" />
      </g>
      <g transform="translate(200 0) scale(-1 1)">
        {/* ear */}
        <path d="M66 66L46 14l38 32" />
        <path d="M60 52l-8-24 20 18z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
        <path d="M56 40l6 4M54 34l4 4" strokeWidth="1.5" />
        {/* outer fur ruff */}
        <path d="M66 66C56 80 48 92 42 104l10-2-16 18 12 1-14 18 15-2-6 18 14-5 1 17 12-8 7 16 8-11 9 13" />
        {/* brow */}
        <path d="M64 80l30 12" strokeWidth="4.6" />
        <path d="M70 76c6-2 14 0 20 4" strokeWidth="1.5" />
        {/* eye */}
        <path d="M70 98c6-7 17-7 24 1-7 5-17 5-24-1z" />
        <circle cx="83" cy="97.5" r="4.2" fill="currentColor" stroke="currentColor" strokeWidth="1" />
        <path d="M94 99l4 9" strokeWidth="1.8" />
        {/* snout + mouth */}
        <path d="M96 94c-2 16-4 30-8 42" />
        <path d="M100 156c-6 6-14 7-21 1" />
        <path d="M86 150c-6 2-12 0-16-4" strokeWidth="1.5" />
        {/* fur strokes */}
        <path d="M84 50c2 8 4 14 4 22M74 58c4 6 6 14 4 22M58 100c6 6 9 14 9 24M50 120c7 6 9 16 7 26M70 134c4 8 5 16 3 24M78 108c4 6 6 14 4 22M62 150c4 6 5 12 3 18" strokeWidth="1.6" />
        <path d="M44 110l8 3M40 128l9 2M42 146l9-1" strokeWidth="1.4" />
        {/* side knot */}
        <path d="M34 172c-12 2-14 18-4 23 10 5 20-5 14-14-6-8-18-2-15 7 2 6 10 7 13 2" />
        <path d="M44 176c6-6 14-6 18 2" strokeWidth="1.8" />
      </g>
      {/* forehead knot emblem */}
      <path d="M100 44l13 20-13 20-13-20z" />
      <circle cx="100" cy="64" r="6" />
      <path d="M100 50c-8 6-8 14 0 14s8-8 0-14zM90 70c4 8 12 10 16 2M110 70c-4 8-12 10-16 2" strokeWidth="1.7" />
      <path d="M100 84v8" strokeWidth="1.8" />
      {/* nose */}
      <path d="M88 136c0-8 24-8 24 0 0 8-8 12-12 12s-12-4-12-12z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
      <path d="M100 148v8" />
      {/* chin interlace knot */}
      <path d="M100 184l10 14-10 14-10-14z" />
      <path d="M100 198c-18-8-34 0-30 14 4 12 22 12 30 2 8 10 26 10 30-2 4-14-12-22-30-14z" />
      <path d="M86 206c4 4 10 4 14 0 4 4 10 4 14 0" strokeWidth="1.7" />
      <circle cx="100" cy="198" r="2.6" fill="currentColor" stroke="currentColor" strokeWidth="1" />
    </g>
  ),
};

export const ART_KEYS = Object.keys(ART);

const SHAPES = new Set(['path', 'circle', 'ellipse', 'line', 'polyline', 'rect']);

// Give every stroke pathLength=1 and a stagger index so CSS can draw it like a pen.
function prepare(node, counter) {
  return Children.map(node, (el) => {
    if (!isValidElement(el)) return el;
    if (SHAPES.has(el.type)) {
      const i = counter.n++;
      return cloneElement(el, { pathLength: 1, style: { ...el.props.style, '--n': i } });
    }
    if (el.props.children) return cloneElement(el, {}, prepare(el.props.children, counter));
    return el;
  });
}

export function FlashArt({ art = 'peony', className = '', draw = true }) {
  if (TRACED[art]) return <TracedSvg slug={TRACED[art]} className={`flash-art ${className}`} label={art} />;
  return <LineArt art={art} className={className} draw={draw} />;
}

function LineArt({ art, className, draw }) {
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!draw) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setDrawn(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [draw]);
  const counter = { n: 0 };
  const body = prepare(ART[art] || ART.peony, counter);
  return (
    <svg
      ref={ref}
      viewBox="0 0 200 200"
      className={`flash-art ${draw ? 'is-drawable' : ''} ${drawn ? 'is-drawn' : ''} ${className}`}
      style={{ '--count': counter.n }}
      role="img"
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}

// Shows an external photo when given, falling back to SVG line art if it fails.
export function ArtImage({ image, art, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (image && !failed) {
    return <img src={image} alt={alt} loading="lazy" className={`art-photo ${className}`} onError={() => setFailed(true)} />;
  }
  return <FlashArt art={art} className={className} />;
}
