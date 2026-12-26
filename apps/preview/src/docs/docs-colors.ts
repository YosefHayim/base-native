import { Platform } from 'react-native'

const lightDocsColors = {
  accent: '#0a7a4a',
  accentSoft: '#e4f4ec',
  stage: '#f6f6f8',
  hairline: '#ececef',
  sheetShadow: '0px 24px 48px -20px rgba(20, 20, 30, 0.16)',
}

const darkDocsColors: typeof lightDocsColors = {
  accent: '#4ade99',
  accentSoft: '#12291f',
  stage: '#111114',
  hairline: '#26262b',
  sheetShadow: '0px 24px 48px -20px rgba(0, 0, 0, 0.6)',
}

type DocsColorName = keyof typeof lightDocsColors

function readDocsColor(colorName: DocsColorName): string {
  if (Platform.OS == 'web') {
    return `var(--docs-${colorName})`
  }

  return lightDocsColors[colorName]
}

function writeVariables(colors: typeof lightDocsColors): string {
  return Object.entries(colors)
    .map(function writeVariable([colorName, color]) {
      return `--docs-${colorName}:${color}`
    })
    .join(';')
}

export function createDocsStyleSheet(): string {
  const lightVariables = writeVariables(lightDocsColors)
  const darkVariables = writeVariables(darkDocsColors)

  return [
    `[data-theme-scope=light],:root{${lightVariables}}`,
    `[data-theme-scope=dark],:root[data-theme=dark]{${darkVariables}}`,
    ':focus-visible{outline:2px solid var(--docs-accent)}',
    // :where lets a tile in a clipped frame draw its ring on the inside.
    ':where(:focus-visible){outline-offset:2px}',
    'input:focus-visible,textarea:focus-visible{outline:none}',
    'body{-webkit-font-smoothing:antialiased}',
    // Keeps what the keyboard reaches below the settings bar of the theme page.
    '#theme-result *{scroll-margin-top:160px}',
    '@media (prefers-reduced-motion: reduce){*{animation-duration:1ms!important;transition-duration:1ms!important}}',
  ].join('')
}

export const docsColors = {
  accent: readDocsColor('accent'),
  accentSoft: readDocsColor('accentSoft'),
  stage: readDocsColor('stage'),
  hairline: readDocsColor('hairline'),
  sheetShadow: readDocsColor('sheetShadow'),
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
