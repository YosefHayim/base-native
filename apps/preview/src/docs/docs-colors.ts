import { Platform } from 'react-native'

const lightDocsColors = {
  accent: '#0a7a4a',
  accentSoft: '#e4f4ec',
  stage: '#f6f6f8',
  hairline: '#ececef',
  sheetShadow: '0px 24px 48px -20px rgba(20, 20, 30, 0.16)',
  page: '#fafafa',
  surface: '#ffffff',
  seeThroughPage: 'rgba(250, 250, 250, 0.84)',
  faint: '#9a9aa3',
  fill: '#f0f0f2',
  floatShadow: '0px 18px 50px -12px rgba(0, 0, 0, 0.28)',
  codeText: '#1c7a4d',
  codeName: '#2b50e2',
  dotRim: 'rgba(255, 255, 255, 0.16)',
}

const darkDocsColors: typeof lightDocsColors = {
  accent: '#4ade99',
  accentSoft: '#12291f',
  stage: '#111114',
  hairline: '#26262b',
  sheetShadow: '0px 24px 48px -20px rgba(0, 0, 0, 0.6)',
  page: '#09090b',
  surface: '#101013',
  seeThroughPage: 'rgba(9, 9, 11, 0.84)',
  faint: '#6d6d77',
  fill: '#1a1a1e',
  floatShadow: '0px 18px 50px -12px rgba(0, 0, 0, 0.6)',
  codeText: '#6fcf9b',
  codeName: '#8fa8ff',
  dotRim: 'rgba(255, 255, 255, 0.4)',
}

// The things on the front page: the laptop, the glass of the three devices and
// the plates in the small scenes.
const lightDeviceColors = {
  glass: 'rgba(255, 255, 255, 0.2)',
  glow: 'transparent',
  lidRim: '#b9bcc2',
  lidLine: '#6c6f75',
  lidEdge: '#25262a',
  baseTop: '#f3f4f6',
  baseUpper: '#d4d6da',
  baseMiddle: '#c2c4c9',
  baseLower: '#94979d',
  baseBottom: '#65686e',
  notch: '#b9bbc0',
  notchEdge: '#84878d',
  browserTop: '#f7f7f8',
  browserBottom: '#efeff1',
  browserLine: '#dcdce0',
  address: '#e3e3e7',
  sceneLight: 'rgba(255, 255, 255, 1)',
  plate: '#ffffff',
  plateRim: 'rgba(255, 255, 255, 1)',
  plateLine: 'rgba(20, 20, 40, 0.09)',
  plateShade: 'rgba(20, 20, 40, 0.16)',
}

const darkDeviceColors: typeof lightDeviceColors = {
  glass: 'rgba(255, 255, 255, 0.08)',
  glow: 'rgba(150, 160, 190, 0.17)',
  lidRim: '#4b4d53',
  lidLine: '#7b7e85',
  lidEdge: '#2c2d32',
  baseTop: '#8b8e95',
  baseUpper: '#65686f',
  baseMiddle: '#54575d',
  baseLower: '#393b40',
  baseBottom: '#232428',
  notch: '#45484d',
  notchEdge: '#2d2f33',
  browserTop: '#2c2c31',
  browserBottom: '#242428',
  browserLine: '#000000',
  address: '#3a3a40',
  sceneLight: 'rgba(160, 170, 200, 0.12)',
  plate: '#1b1b1f',
  plateRim: 'rgba(255, 255, 255, 0.16)',
  plateLine: 'rgba(255, 255, 255, 0.08)',
  plateShade: 'rgba(0, 0, 0, 0.6)',
}

type DocsColorName = keyof typeof lightDocsColors
type DeviceColorName = keyof typeof lightDeviceColors

function readDocsColor(colorName: DocsColorName): string {
  if (Platform.OS == 'web') {
    return `var(--docs-${colorName})`
  }

  return lightDocsColors[colorName]
}

export function readDeviceColor(colorName: DeviceColorName): string {
  if (Platform.OS == 'web') {
    return `var(--docs-${colorName})`
  }

  return lightDeviceColors[colorName]
}

function writeVariables(colors: Record<string, string>): string {
  return Object.entries(colors)
    .map(function writeVariable([colorName, color]) {
      return `--docs-${colorName}:${color}`
    })
    .join(';')
}

export function createDocsStyleSheet(): string {
  const lightVariables = writeVariables({
    ...lightDocsColors,
    ...lightDeviceColors,
  })

  const darkVariables = writeVariables({
    ...darkDocsColors,
    ...darkDeviceColors,
  })

  return [
    `[data-theme-scope=light],:root{${lightVariables}}`,
    `[data-theme-scope=dark],:root[data-theme=dark]{${darkVariables}}`,
    ':focus-visible{outline:2px solid var(--docs-accent)}',
    // :where lets a tile in a clipped frame draw its ring on the inside.
    ':where(:focus-visible){outline-offset:2px}',
    'input:focus-visible,textarea:focus-visible{outline:none}',
    'body{-webkit-font-smoothing:antialiased}',
    // Keeps what the keyboard reaches below the settings bar of the design page.
    '#design-result *{scroll-margin-top:160px}',
    // React Native styles have no blur, sticky, clip, mask or balanced lines.
    '#docs-top-bar{backdrop-filter:blur(16px)}',
    '#front-page *{scroll-margin-block:80px}',
    '#front-headline,#front-introduction{text-wrap:balance}',
    '#front-headline>span{display:block}',
    // The centered names would move each time a slow connection delivers one.
    '#front-platforms:not(:has(+ #front-platforms-end)){visibility:hidden}',
    '#front-wall-section{overflow:clip}',
    '#front-wall{mask-image:linear-gradient(#000 82%,transparent 98%)}',
    '#front-design-bar{position:sticky;bottom:24px}',
    // The built page must already look right, before a script knows the window.
    '@media (width < 1240px){#page-links-column{display:none}}',
    '@media (width >= 1240px){#component-page{justify-content:flex-start}}',
    // Three boxes a row, or two when three would be narrower than 150 pixels.
    '#theme-effects-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(33% - 11px,min(150px,50% - 8px)),1fr))}',
    'a{transition:color .2s,background-color .2s,border-color .2s,opacity .2s}',
    // A new page would come in with the old colors of its links, still fading.
    'html:active-view-transition a{transition:none}',
    '@keyframes docsPageEnter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion: reduce){*{animation-duration:1ms!important;transition-duration:1ms!important}}',
  ].join('')
}

export const docsColors = {
  accent: readDocsColor('accent'),
  accentSoft: readDocsColor('accentSoft'),
  stage: readDocsColor('stage'),
  hairline: readDocsColor('hairline'),
  sheetShadow: readDocsColor('sheetShadow'),
  page: readDocsColor('page'),
  surface: readDocsColor('surface'),
  seeThroughPage: readDocsColor('seeThroughPage'),
  faint: readDocsColor('faint'),
  fill: readDocsColor('fill'),
  floatShadow: readDocsColor('floatShadow'),
  codeText: readDocsColor('codeText'),
  codeName: readDocsColor('codeName'),
  dotRim: readDocsColor('dotRim'),
}

export function pickCodeFont(): string {
  switch (Platform.OS) {
    case 'web':
      return 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace'

    case 'ios':
      return 'Menlo'

    default:
      return 'monospace'
  }
}
