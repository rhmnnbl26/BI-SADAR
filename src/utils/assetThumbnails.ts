// Minimalist technical vector thumbnails for asset categories and inspection evidence.

function buildEquipmentSvg(
  bg: string,
  stroke: string,
  accent: string,
  innerPaths: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
  <rect width="400" height="280" fill="${bg}"/>
  <g stroke="#E2E8F0" stroke-width="1" opacity="0.65">
    <line x1="0" y1="70" x2="400" y2="70"/>
    <line x1="0" y1="140" x2="400" y2="140"/>
    <line x1="0" y1="210" x2="400" y2="210"/>
    <line x1="100" y1="0" x2="100" y2="280"/>
    <line x1="200" y1="0" x2="200" y2="280"/>
    <line x1="300" y1="0" x2="300" y2="280"/>
  </g>
  <rect x="90" y="42" width="220" height="196" rx="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <g stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${innerPaths}
  </g>
  <circle cx="288" cy="64" r="5" fill="${accent}"/>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ASSET_THUMBNAILS = {
  ac: buildEquipmentSvg(
    '#F1F5F9',
    '#003F87',
    '#0066B3',
    `<rect x="122" y="88" width="156" height="68" rx="8" fill="#F8FAFC"/>
     <line x1="138" y1="134" x2="262" y2="134"/>
     <line x1="146" y1="144" x2="254" y2="144" stroke="#0066B3"/>
     <path d="M158 168c0 10-8 14-8 22M200 168c0 10-8 14-8 22M242 168c0 10-8 14-8 22" stroke="#0066B3"/>`
  ),
  printer: buildEquipmentSvg(
    '#F1F5F9',
    '#0F172A',
    '#0066B3',
    `<path d="M150 96V76h100v20" fill="#F8FAFC"/>
     <rect x="126" y="96" width="148" height="72" rx="8" fill="#F8FAFC"/>
     <rect x="150" y="140" width="100" height="58" rx="4" fill="#FFFFFF"/>
     <line x1="166" y1="158" x2="234" y2="158" stroke="#64748B"/>
     <line x1="166" y1="174" x2="218" y2="174" stroke="#64748B"/>
     <circle cx="250" cy="116" r="4" fill="#0066B3"/>`
  ),
  genset: buildEquipmentSvg(
    '#F8FAFC',
    '#1E293B',
    '#B45309',
    `<rect x="124" y="88" width="152" height="104" rx="8" fill="#F8FAFC"/>
     <line x1="144" y1="112" x2="144" y2="168"/>
     <line x1="160" y1="112" x2="160" y2="168"/>
     <line x1="176" y1="112" x2="176" y2="168"/>
     <path d="M222 108l-14 26h18l-12 28" stroke="#B45309" stroke-width="3"/>`
  ),
  server: buildEquipmentSvg(
    '#F1F5F9',
    '#003F87',
    '#15803D',
    `<rect x="136" y="76" width="128" height="36" rx="5" fill="#F8FAFC"/>
     <rect x="136" y="122" width="128" height="36" rx="5" fill="#F8FAFC"/>
     <rect x="136" y="168" width="128" height="36" rx="5" fill="#F8FAFC"/>
     <circle cx="154" cy="94" r="3.5" fill="#15803D"/>
     <circle cx="154" cy="140" r="3.5" fill="#15803D"/>
     <circle cx="154" cy="186" r="3.5" fill="#0066B3"/>
     <line x1="210" y1="94" x2="246" y2="94" stroke="#64748B"/>
     <line x1="210" y1="140" x2="246" y2="140" stroke="#64748B"/>
     <line x1="210" y1="186" x2="246" y2="186" stroke="#64748B"/>`
  ),
  furniture: buildEquipmentSvg(
    '#F8FAFC',
    '#334155',
    '#0066B3',
    `<rect x="126" y="102" width="148" height="16" rx="4" fill="#F1F5F9"/>
     <line x1="144" y1="118" x2="144" y2="188"/>
     <line x1="256" y1="118" x2="256" y2="188"/>
     <line x1="144" y1="152" x2="256" y2="152" stroke="#94A3B8"/>`
  ),
  av: buildEquipmentSvg(
    '#F1F5F9',
    '#003F87',
    '#0066B3',
    `<rect x="124" y="84" width="152" height="94" rx="8" fill="#F8FAFC"/>
     <polygon points="188,114 222,131 188,148" fill="#0066B3" stroke="none"/>
     <line x1="170" y1="196" x2="230" y2="196"/>
     <line x1="200" y1="178" x2="200" y2="196"/>`
  ),
  security: buildEquipmentSvg(
    '#F1F5F9',
    '#0F172A',
    '#DC2626',
    `<path d="M200 82l52 20v38c0 34-22 56-52 68-30-12-52-34-52-68v-38l52-20z" fill="#F8FAFC"/>
     <circle cx="200" cy="136" r="14" stroke="#003F87"/>
     <circle cx="200" cy="136" r="4" fill="#DC2626" stroke="none"/>`
  ),
  pump: buildEquipmentSvg(
    '#F1F5F9',
    '#003F87',
    '#0066B3',
    `<circle cx="192" cy="144" r="38" fill="#F8FAFC"/>
     <circle cx="192" cy="144" r="14" stroke="#0066B3"/>
     <path d="M192 106V84h54v20h-22" />
     <line x1="144" y1="186" x2="244" y2="186"/>`
  ),
  evidence: buildEquipmentSvg(
    '#F8FAFC',
    '#475569',
    '#B45309',
    `<rect x="130" y="92" width="140" height="96" rx="8" fill="#F1F5F9"/>
     <circle cx="166" cy="122" r="10" stroke="#B45309"/>
     <path d="M138 176l38-34 26 24 22-18 38 28" stroke="#003F87"/>`
  ),
};

export const PRESET_ASSET_PHOTO_OPTIONS = [
  { label: 'Unit Pendingin / AC', value: ASSET_THUMBNAILS.ac },
  { label: 'Perangkat IT / Server', value: ASSET_THUMBNAILS.server },
  { label: 'Printer / Scanner', value: ASSET_THUMBNAILS.printer },
  { label: 'Mebel & Furnitur', value: ASSET_THUMBNAILS.furniture },
  { label: 'Audio Visual', value: ASSET_THUMBNAILS.av },
  { label: 'Genset & Kelistrikan', value: ASSET_THUMBNAILS.genset },
  { label: 'Keamanan & CCTV', value: ASSET_THUMBNAILS.security },
  { label: 'Utilitas Gedung', value: ASSET_THUMBNAILS.pump },
];
