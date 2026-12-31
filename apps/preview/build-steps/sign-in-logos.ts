import { fileURLToPath } from 'node:url'

import { BRAND_ICON_SVGS } from '../../../packages/ui/src/icons/brand-icon/svgs.ts'

export const signInLogosFile = fileURLToPath(
  new URL('../../../packages/ui/src/screens/sign-in-logos.ts', import.meta.url),
)

// The companies in screen-other-ways.tsx. The kit keeps the drawings of all brands
// in one file, and somebody who signs in shouldn't wait for all of them.
const COMPANIES_TO_SIGN_IN_WITH: (keyof typeof BRAND_ICON_SVGS)[] = [
  'apple',
  'discord',
  'facebook',
  'github',
  'gitlab',
  'google',
  'linkedin',
  'microsoft',
  'slack',
  'spotify',
  'tiktok',
  'twitch',
  'twitter',
]

const TOP_OF_FILE = `// Written by \`pnpm --filter preview facts\` from icons/brand-icon/svgs.ts, never
// typed in. The logos are trademarks of their companies. Apple, Facebook, Google
// and X are under the MIT License, Copyright (c) 2025 Untitled UI. Microsoft is
// drawn here, and the others are CC0. The full texts: https://github.com/touchmade/touchmade/tree/main/packages/ui/licenses
export const SIGN_IN_LOGOS = {`

export function writeSignInLogos() {
  const logos = COMPANIES_TO_SIGN_IN_WITH.map(function writeLogo(company) {
    return `  ${company}:\n    '${BRAND_ICON_SVGS[company].svg}',`
  })

  return [TOP_OF_FILE, ...logos, '}\n'].join('\n')
}
