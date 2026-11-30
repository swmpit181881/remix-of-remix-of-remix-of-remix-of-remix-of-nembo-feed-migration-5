import hairSilhouette from '@/assets/ggs-beauty-woman-hair-silhouette.png?inline';
import menHairSilhouette from '@/assets/ggs-men-hair-profile-gold.png?inline';

export type StampInkId = 'magenta' | 'navy' | 'black';

export type StampInkPreset = {
  id: StampInkId;
  label: string;
  hex: string;
  note: string;
};

export const GGS_LOYALTY_STAMP = {
  brand: 'GGS BEAUTY & GROOMING',
  subtitle: 'KARTU LANGGANAN • 10× KUNJUNGAN',
  innerHeading: '10 STEMPEL',
  diameterCm: 4.5,
  diameterMm: 45,
  stampCount: 10,
  exportDpi: 600,
  exportPx: Math.round((45 / 25.4) * 600),
  rewardLead: 'DATANG 10× GRATIS:',
  femaleReward: 'CEWEK • GRATIS CREAMBATH',
  maleReward: 'COWOK • GRATIS CUKUR',
} as const;

export const STAMP_INK_PRESETS: readonly StampInkPreset[] = [
  { id: 'magenta', label: 'Magenta GGS', hex: '#b81559', note: 'Warna khas GGS' },
  { id: 'navy', label: 'Biru Navy', hex: '#0f2942', note: 'Netral cewek & cowok' },
  { id: 'black', label: 'Hitam Master', hex: '#111111', note: 'Siap cetak tukang stempel' },
] as const;

export const STAMP_SLOTS = Array.from({ length: GGS_LOYALTY_STAMP.stampCount }, (_, i) => {
  const num = i + 1;
  const row = i < 5 ? 0 : 1;
  const col = i % 5;
  return {
    number: num,
    cx: 129 + col * 48,
    cy: row === 0 ? 168 : 218,
    isReward: num === GGS_LOYALTY_STAMP.stampCount,
  };
});

/* ============ Long strip of paper with 10 round stamps ============ */

export type StampStripVariant = 'plain' | 'banded';
export type StampCardAudience = 'women' | 'men';

export const GGS_BEAUTY_CARD = {
  brand: 'GGS Beauty',
  subtitle: 'KARTU LANGGANAN • KHUSUS CEWEK',
  visitsRequired: 10,
  reward: 'GRATIS CREAMBATH',
  whatsapp: '0823-4277-7723',
  instagram: '@ggsbeauty.hair.co',
} as const;

export const GGS_MEN_CARD = {
  brand: 'GGS Barber',
  subtitle: 'KARTU LANGGANAN • KHUSUS COWOK',
  visitsRequired: 10,
  reward: 'GRATIS CUKUR',
  whatsapp: '0813-3335-9200',
  instagram: '@hairstudio.ggs.grt',
} as const;

export const STAMP_CARDS = { women: GGS_BEAUTY_CARD, men: GGS_MEN_CARD } as const;

export const STAMP_STRIP = {
  count: 10,
  diameterMm: 45,
  gapMm: 3,
  marginMm: 5,
  bandMm: 25,
  exportDpi: 450, // highest that stays under iPhone/iPad's ~16.7 MP canvas limit for the 487 × 80 mm strip
} as const;

/** 5 + 10×45 + 9×3 + 5 = 487 mm */
export const STRIP_LENGTH_MM =
  STAMP_STRIP.marginMm * 2 +
  STAMP_STRIP.count * STAMP_STRIP.diameterMm +
  (STAMP_STRIP.count - 1) * STAMP_STRIP.gapMm;

/** 5 + 45 + 5 = 55 mm */
export const STRIP_HEIGHT_PLAIN_MM = STAMP_STRIP.diameterMm + STAMP_STRIP.marginMm * 2;

/** 25 + 5 + 45 + 5 = 80 mm */
export const STRIP_HEIGHT_BANDED_MM =
  STAMP_STRIP.bandMm +
  STAMP_STRIP.marginMm +
  STAMP_STRIP.diameterMm +
  STAMP_STRIP.marginMm;

export const STAMP_STRIP_SIZES: Record<StampStripVariant, { widthMm: number; heightMm: number }> = {
  plain: { widthMm: STRIP_LENGTH_MM, heightMm: STRIP_HEIGHT_PLAIN_MM },
  banded: { widthMm: STRIP_LENGTH_MM, heightMm: STRIP_HEIGHT_BANDED_MM },
};

export function stripExportPx(variant: StampStripVariant) {
  const { widthMm, heightMm } = STAMP_STRIP_SIZES[variant];
  const toPx = (mm: number) => Math.round((mm / 25.4) * STAMP_STRIP.exportDpi);
  return { width: toPx(widthMm), height: toPx(heightMm) };
}

/** x centre of every round stamp on the strip, measured in mm from the left paper edge. */
export const STAMP_STRIP_CELLS = Array.from({ length: STAMP_STRIP.count }, (_, i) => ({
  number: i + 1,
  offsetX: STAMP_STRIP.marginMm + STAMP_STRIP.diameterMm / 2 + i * (STAMP_STRIP.diameterMm + STAMP_STRIP.gapMm),
  isReward: i + 1 === STAMP_STRIP.count,
}));

/** y centre of the round stamps for a given strip variant, in mm from the top paper edge. */
export function stripStampCenterY(variant: StampStripVariant) {
  return variant === 'banded'
    ? STAMP_STRIP.bandMm + STAMP_STRIP.marginMm + STAMP_STRIP.diameterMm / 2
    : STRIP_HEIGHT_PLAIN_MM / 2;
}

/** Visit labels sit above the full 45 mm stamping area, never inside it. */
export function stripStampLabelY(variant: StampStripVariant) {
  return stripStampCenterY(variant) - STAMP_STRIP.diameterMm / 2 - 2;
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Builds a print-ready vector SVG of the long strip of paper carrying ten Ø 45 mm
 * round stamps in one row. 1 SVG unit = 1 mm, so width/height carry real millimetres.
 */
export function buildStampStripSvg(inkHex: string, variant: StampStripVariant = 'plain', audience: StampCardAudience = 'women'): string {
  const card = STAMP_CARDS[audience];
  const { widthMm, heightMm } = STAMP_STRIP_SIZES[variant];
  const cy = stripStampCenterY(variant);
  const rightEdge = widthMm - STAMP_STRIP.marginMm;

  const silhouetteImage = (x: number, y: number, size: number) =>
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 1024 1024"><use href="#ggs-beauty-hair"/></svg>`;

  const cutMarks = STAMP_STRIP_CELLS.slice(0, -1)
    .map((cell) => {
      const x = cell.offsetX + STAMP_STRIP.diameterMm / 2 + STAMP_STRIP.gapMm / 2;
      return `<line x1="${x}" y1="${variant === 'banded' ? 30 : 2}" x2="${x}" y2="${heightMm - 2}" stroke="${inkHex}" stroke-width="0.25" stroke-opacity="0.25" stroke-dasharray="1 1.6"/>`;
    })
    .join('\n  ');

  const cells = STAMP_STRIP_CELLS.map((cell) => `<g>
    ${variant === 'banded' ? `<circle cx="${cell.offsetX}" cy="${cy}" r="23.2" fill="none" stroke="${inkHex}" stroke-width="0.25" stroke-dasharray="0.4 0.8"/>
    <circle cx="${cell.offsetX}" cy="${cy}" r="22.5" fill="#ffffff"/>
    <rect x="${cell.offsetX - 3.2}" y="${stripStampLabelY(variant) - 2.9}" width="6.4" height="3.4" rx="1.7" fill="${inkHex}"/>` : ''}
    <circle cx="${cell.offsetX}" cy="${cy}" r="22.25" fill="none" stroke="${inkHex}" stroke-width="0.5"/>
    <text x="${cell.offsetX}" y="${stripStampLabelY(variant)}" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="2.5" font-weight="800" fill="${variant === 'banded' ? '#ffffff' : inkHex}">${cell.number}</text>
    <text x="${cell.offsetX + 5}" y="${stripStampLabelY(variant)}" font-family="'DM Sans', Arial, sans-serif" font-size="2.2" font-weight="800" letter-spacing="0.2" fill="${inkHex}">POIN</text>
    <line x1="${cell.offsetX + 11.6}" y1="${stripStampLabelY(variant) + 0.3}" x2="${cell.offsetX + 21}" y2="${stripStampLabelY(variant) + 0.3}" stroke="${inkHex}" stroke-width="0.25"/>
  </g>`).join('\n  ');

  const band =
    variant === 'banded'
      ? `<defs>
    <image id="ggs-beauty-hair" href="${audience === 'men' ? menHairSilhouette : hairSilhouette}" width="1024" height="1024"/>
    <pattern id="ggs-beauty-salon-pattern" width="32" height="16" patternUnits="userSpaceOnUse">
      <path d="M -8 16 Q 0 -4 8 8 T 24 8 T 40 8 M -6 16 Q 2 -2 10 10 T 26 10 T 42 10" fill="none" stroke="${inkHex}" stroke-width="0.2" stroke-opacity="0.1"/>
    </pattern>
    <mask id="ggs-beauty-exterior">
      <rect width="${widthMm}" height="${heightMm}" fill="#ffffff"/>
      ${STAMP_STRIP_CELLS.map((cell) => `<circle cx="${cell.offsetX}" cy="${cy}" r="23.5" fill="#000000"/>`).join('')}
    </mask>
  </defs>
  <rect width="${widthMm}" height="${heightMm}" fill="${inkHex}" fill-opacity="0.09"/>
  <rect width="${widthMm}" height="${heightMm}" fill="url(#ggs-beauty-salon-pattern)"/>
  <g mask="url(#ggs-beauty-exterior)">
    ${[0, 0.5, 1].map((dy) => `<path d="M 0 ${heightMm - 2.6 + dy} Q 60 ${heightMm - 4 + dy} 122 ${heightMm - 2.6 + dy} T 244 ${heightMm - 2.6 + dy} T 366 ${heightMm - 2.6 + dy} T 488 ${heightMm - 2.6 + dy}" fill="none" stroke="${inkHex}" stroke-width="0.6" stroke-opacity="0.25"/>`).join('')}
  </g>
  <rect x="0" y="0" width="${widthMm}" height="24" fill="${inkHex}"/>
  <rect x="2" y="2" width="${widthMm - 4}" height="20" rx="1" fill="none" stroke="#ffffff" stroke-width="0.3" stroke-opacity="0.55"/>
  ${silhouetteImage(4, 0.5, 23)}
  ${silhouetteImage(290, 0.5, 23)}
  <path d="M 153 5 V 19 M 329 5 V 19" stroke="#ffffff" stroke-width="0.3" stroke-opacity="0.4"/>
  <g transform="translate(166 12.3) scale(0.45)" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 1 0 H 2.5 L 3.5 2 L 2.5 3 Q 3.5 5 5 5.5 L 6 4.5 L 8 5.5 V 7 Q 1 8 0 1 Z"/>
  </g>
  <text x="171.5" y="15.5" font-family="Arial, sans-serif" font-size="3.8" font-weight="700" fill="#ffffff">${escapeXml(card.whatsapp)}</text>
  <g transform="translate(201 12.6) scale(0.5)" fill="none" stroke="#ffffff" stroke-width="1">
    <rect width="7" height="7" rx="2"/><circle cx="3.5" cy="3.5" r="1.7"/><circle cx="5.6" cy="1.4" r="0.3"/>
  </g>
  <text x="206.5" y="15.5" font-family="Arial, sans-serif" font-size="3.8" font-weight="700" fill="#ffffff">${escapeXml(card.instagram)}</text>
  <text x="32" y="14.5" font-family="Georgia, serif" font-size="12" font-style="${audience === 'men' ? 'normal' : 'italic'}" fill="#ffffff">${escapeXml(card.brand)}</text>
  <text x="32" y="21" font-family="Arial, sans-serif" font-size="3" font-weight="700" fill="#ffffff">${escapeXml(card.subtitle)}</text>
  <text x="${rightEdge - 18}" y="9" text-anchor="end" font-family="Arial, sans-serif" font-size="3.5" font-weight="700" fill="#ffffff">SETELAH ${card.visitsRequired}× KUNJUNGAN</text>
  <text x="${rightEdge - 18}" y="18.5" text-anchor="end" font-family="Georgia, serif" font-size="7.5" fill="#ffffff">${escapeXml(card.reward)}</text>`
      : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}" role="img" aria-label="Kartu ${escapeXml(card.brand)} ${widthMm} mm × ${heightMm} mm berisi ${STAMP_STRIP.count} bulatan kosong berdiameter 45 mm">
  <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="#ffffff"/>
  ${band}
  ${cutMarks}
  ${cells}
</svg>`;
}

/** Builds a print-ready 45 mm × 45 mm vector SVG (1 unit = 0.1 mm) for rubber/flash stamp production. */
export function buildLoyaltyStampSvg(inkHex: string): string {
  const slotsMarkup = STAMP_SLOTS.map(({ number, cx, cy, isReward }) => {
    if (isReward) {
      return [
        `<circle cx="${cx}" cy="${cy}" r="19" fill="${inkHex}" stroke="${inkHex}" stroke-width="2.4"/>`,
        `<circle cx="${cx}" cy="${cy}" r="15" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="2.4 2"/>`,
        `<text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="central" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="800" fill="#ffffff">${number}</text>`,
      ].join('');
    }
    return [
      `<circle cx="${cx}" cy="${cy}" r="19" fill="none" stroke="${inkHex}" stroke-width="2.4"/>`,
      `<text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="central" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="700" fill="${inkHex}">${number}</text>`,
    ].join('');
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${GGS_LOYALTY_STAMP.diameterMm}mm" height="${GGS_LOYALTY_STAMP.diameterMm}mm" viewBox="0 0 450 450" role="img" aria-label="Desain stempel bulat 4,5 cm 10 kunjungan GGS Beauty &amp; Grooming">
  <defs>
    <path id="ggst-top-arc" d="M 47,225 A 178,178 0 1,1 403,225" />
    <path id="ggst-bottom-arc" d="M 38,225 A 187,187 0 0,0 412,225" />
  </defs>
  <circle cx="225" cy="225" r="219" fill="none" stroke="${inkHex}" stroke-width="6" />
  <circle cx="225" cy="225" r="208" fill="none" stroke="${inkHex}" stroke-width="2" />
  <circle cx="225" cy="225" r="158" fill="none" stroke="${inkHex}" stroke-width="2" />
  <circle cx="225" cy="225" r="152" fill="none" stroke="${inkHex}" stroke-width="1.2" stroke-dasharray="3 3.5" />

  <text font-family="'DM Sans', Arial, sans-serif" font-size="21.5" font-weight="800" letter-spacing="2.6" fill="${inkHex}">
    <textPath href="#ggst-top-arc" startOffset="50%" text-anchor="middle">★ ${escapeXml(GGS_LOYALTY_STAMP.brand)} ★</textPath>
  </text>
  <text font-family="'DM Sans', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="1.6" fill="${inkHex}">
    <textPath href="#ggst-bottom-arc" startOffset="50%" text-anchor="middle">${escapeXml(GGS_LOYALTY_STAMP.subtitle)}</textPath>
  </text>

  <text x="225" y="122" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="19" font-weight="800" letter-spacing="2" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.innerHeading)}</text>
  <line x1="154" y1="133" x2="296" y2="133" stroke="${inkHex}" stroke-width="1.6" />

  ${slotsMarkup}

  <line x1="112" y1="252" x2="338" y2="252" stroke="${inkHex}" stroke-width="1.8" />
  <text x="225" y="275" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="13.5" font-weight="800" letter-spacing="1.4" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.rewardLead)}</text>
  <text x="225" y="301" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="800" letter-spacing="0.4" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.femaleReward)}</text>
  <text x="225" y="324" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="14.5" font-weight="800" letter-spacing="0.4" fill="${inkHex}">${escapeXml(GGS_LOYALTY_STAMP.maleReward)}</text>
  <text x="225" y="346" text-anchor="middle" font-family="'DM Sans', Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="${inkHex}">★ TERIMA KASIH ★</text>
</svg>`;
}

/** Clean GGS Beauty brand stamp used to mark each Ø 45 mm card circle: Ø 40 mm, vector, 1 unit = 0.1 mm. */
export const GGS_CLEAN_STAMP = { diameterMm: 40, exportPx: Math.round((40 / 25.4) * 600) } as const;

export function buildCleanBrandStampSvg(inkHex: string): string {
  const font = `font-family="'DM Sans', Arial, sans-serif"`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="40mm" height="40mm" viewBox="0 0 400 400" role="img" aria-label="Stempel bersih GGS Beauty Ø 4 cm">
  <defs>
    <path id="ggsc-top" d="M 72,200 A 128,128 0 1,1 328,200" />
    <path id="ggsc-bottom" d="M 58,200 A 142,142 0 0,0 342,200" />
  </defs>
  <circle cx="200" cy="200" r="194" fill="none" stroke="${inkHex}" stroke-width="7" />
  <circle cx="200" cy="200" r="182" fill="none" stroke="${inkHex}" stroke-width="2" />
  <circle cx="200" cy="200" r="104" fill="none" stroke="${inkHex}" stroke-width="2" />
  <text ${font} font-size="34" font-weight="800" letter-spacing="7" fill="${inkHex}">
    <textPath href="#ggsc-top" startOffset="50%" text-anchor="middle">GGS BEAUTY</textPath>
  </text>
  <text ${font} font-size="20" font-weight="700" letter-spacing="4" fill="${inkHex}">
    <textPath href="#ggsc-bottom" startOffset="50%" text-anchor="middle">GROOMING IS BETTER</textPath>
  </text>
  <circle cx="62" cy="200" r="5" fill="${inkHex}" />
  <circle cx="338" cy="200" r="5" fill="${inkHex}" />
  <text x="200" y="215" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="66" font-weight="700" letter-spacing="2" fill="${inkHex}">GGS</text>
  <line x1="150" y1="236" x2="250" y2="236" stroke="${inkHex}" stroke-width="2" />
  <text x="200" y="260" text-anchor="middle" ${font} font-size="14" font-weight="700" letter-spacing="3.5" fill="${inkHex}">GARUT</text>
</svg>`;
}

/**
 * Stamp-ready version of the owner's GGS Beauty logo: same composition (scissors over a
 * roof, two crowns, GGS monogram, BEAUTY, SALON & SPA, diamond divider, curved motto) but
 * flattened to one ink colour with no gradients, bevels or sparkles, so a rubber-stamp
 * maker can cut it. Ø 40 mm, 1 unit = 0.1 mm.
 */
export const GGS_LOGO_STAMP = { diameterMm: 40, exportPx: Math.round((40 / 25.4) * 600) } as const;

export function buildLogoStampSvg(inkHex: string): string {
  const font = `font-family="'DM Sans', Arial, sans-serif"`;
  const serif = `font-family="Georgia, 'Times New Roman', serif"`;

  const crown = (cx: number, baseY: number) => `
    <path d="M ${cx - 15} ${baseY} L ${cx - 15} ${baseY - 12} L ${cx - 7} ${baseY - 6} L ${cx} ${baseY - 18} L ${cx + 7} ${baseY - 6} L ${cx + 15} ${baseY - 12} L ${cx + 15} ${baseY} Z" fill="${inkHex}" />
    <rect x="${cx - 15}" y="${baseY}" width="30" height="4.5" fill="${inkHex}" />
    <circle cx="${cx - 15}" cy="${baseY - 14}" r="2" fill="${inkHex}" />
    <circle cx="${cx}" cy="${baseY - 20}" r="2" fill="${inkHex}" />
    <circle cx="${cx + 15}" cy="${baseY - 14}" r="2" fill="${inkHex}" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="40mm" height="40mm" viewBox="0 0 400 400" role="img" aria-label="Stempel logo GGS Beauty Salon and Spa satu warna, diameter 4 cm">
  <defs>
    <path id="ggsl-bottom" d="M 48,200 A 152,152 0 0,0 352,200" />
  </defs>

  <circle cx="200" cy="200" r="194" fill="none" stroke="${inkHex}" stroke-width="7" />
  <circle cx="200" cy="200" r="182" fill="none" stroke="${inkHex}" stroke-width="2" />

  <g fill="none" stroke="${inkHex}" stroke-width="3.6" stroke-linecap="round">
    <circle cx="184" cy="64" r="8.5" />
    <circle cx="216" cy="64" r="8.5" />
  </g>
  <g stroke="${inkHex}" stroke-width="4.2" stroke-linecap="round">
    <line x1="184" y1="72" x2="216" y2="104" />
    <line x1="216" y1="72" x2="184" y2="104" />
  </g>
  <circle cx="200" cy="88" r="2.8" fill="${inkHex}" />

  <path d="M 154 132 L 200 108 L 246 132" fill="none" stroke="${inkHex}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
  <path d="M 163 140 L 200 121 L 237 140" fill="none" stroke="${inkHex}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />

  ${crown(171, 166)}
  ${crown(229, 166)}

  <text x="200" y="232" text-anchor="middle" ${serif} font-size="62" font-weight="700" letter-spacing="1" fill="${inkHex}">GGS</text>
  <text x="200" y="272" text-anchor="middle" ${serif} font-size="38" font-weight="700" letter-spacing="3.5" fill="${inkHex}">BEAUTY</text>
  <text x="200" y="292" text-anchor="middle" ${font} font-size="14.5" font-weight="700" letter-spacing="3.2" fill="${inkHex}">SALON &amp; SPA</text>

  <line x1="128" y1="303" x2="186" y2="303" stroke="${inkHex}" stroke-width="1.8" />
  <line x1="214" y1="303" x2="272" y2="303" stroke="${inkHex}" stroke-width="1.8" />
  <path d="M 200 297 L 206 303 L 200 309 L 194 303 Z" fill="${inkHex}" />

  <text ${font} font-size="16.5" font-weight="700" letter-spacing="2.6" fill="${inkHex}">
    <textPath href="#ggsl-bottom" startOffset="50%" text-anchor="middle">GROOMING IS BETTER</textPath>
  </text>
</svg>`;
}
