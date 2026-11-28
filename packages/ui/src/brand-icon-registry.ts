import { BRAND_ICON_SVGS } from './brand-icon-svgs'

const BRAND_ICON_NAMES = [
  'amazon',
  'apple',
  'discord',
  'dribble',
  'dropbox',
  'facebook',
  'figma',
  'github',
  'gitlab',
  'google',
  'google-play',
  'line',
  'linkedin',
  'microsoft',
  'notion',
  'reddit',
  'slack',
  'spotify',
  'tiktok',
  'twitch',
  'twitter',
  'zoom',
] as const

export type BrandIconName = (typeof BRAND_ICON_NAMES)[number]

export interface BrandIconDefinition {
  color: string
  guidelines?: string
  license?: string
  monoSvg: string
  source: string
  svg: string
  title: string
}

export function readBrandIconDefinition(
  name: BrandIconName,
): BrandIconDefinition {
  const definition = brandIconDefinitions[name]
  const isMissing = definition == null

  if (isMissing) {
    throw new Error(`brand icon name is unknown: ${String(name)}`)
  }

  return definition
}

export function listBrandIconNames(): readonly BrandIconName[] {
  return BRAND_ICON_NAMES
}

const SOCIAL_SYMBOL_SOURCE =
  'https://github.com/YosefHayim/base-native/blob/9b96727/packages/ui/src/social-button.tsx'
const STORE_SYMBOL_SOURCE =
  'https://github.com/YosefHayim/base-native/blob/9b96727/packages/ui/src/mobile-app-store-buttons.tsx'
const BRAND_USAGE =
  'Brand assets remain trademarks of their owners; follow the linked guidelines.'
const GOOGLE_PLAY_SOURCE =
  'https://partnermarketinghub.withgoogle.com/brands/google-play/visual-identity/primary-logos/'

const brandIconDefinitions: Record<BrandIconName, BrandIconDefinition> = {
  amazon: {
    color: '#ff9900',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.amazon.svg,
    monoSvg: BRAND_ICON_SVGS.amazon.monoSvg,
    title: 'Amazon',
  },
  apple: {
    color: '#000000',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.apple.svg,
    monoSvg: BRAND_ICON_SVGS.apple.monoSvg,
    title: 'Apple',
  },
  discord: {
    color: '#5865f2',
    guidelines: 'https://discord.com/branding',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.discord.svg,
    monoSvg: BRAND_ICON_SVGS.discord.monoSvg,
    title: 'Discord',
  },
  dribble: {
    color: '#ea4c89',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.dribble.svg,
    monoSvg: BRAND_ICON_SVGS.dribble.monoSvg,
    title: 'Dribbble',
  },
  dropbox: {
    color: '#0061ff',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.dropbox.svg,
    monoSvg: BRAND_ICON_SVGS.dropbox.monoSvg,
    title: 'Dropbox',
  },
  facebook: {
    color: '#1877f2',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.facebook.svg,
    monoSvg: BRAND_ICON_SVGS.facebook.monoSvg,
    title: 'Facebook',
  },
  figma: {
    color: '#f24e1e',
    guidelines: 'https://www.figma.com/using-the-figma-brand/',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.figma.svg,
    monoSvg: BRAND_ICON_SVGS.figma.monoSvg,
    title: 'Figma',
  },
  github: {
    color: '#181717',
    guidelines: 'https://github.com/logos',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.github.svg,
    monoSvg: BRAND_ICON_SVGS.github.monoSvg,
    title: 'GitHub',
  },
  gitlab: {
    color: '#fc6d26',
    guidelines:
      'https://about.gitlab.com/handbook/marketing/corporate-marketing/brand-activation/trademark-guidelines/',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.gitlab.svg,
    monoSvg: BRAND_ICON_SVGS.gitlab.monoSvg,
    title: 'GitLab',
  },
  google: {
    color: '#4285f4',
    guidelines: 'https://about.google/brand-resource-center/brand-elements/',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.google.svg,
    monoSvg: BRAND_ICON_SVGS.google.monoSvg,
    title: 'Google',
  },
  'google-play': {
    color: '#414141',
    guidelines: GOOGLE_PLAY_SOURCE,
    license: BRAND_USAGE,
    source: STORE_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS['google-play'].svg,
    monoSvg: BRAND_ICON_SVGS['google-play'].monoSvg,
    title: 'Google Play',
  },
  line: {
    color: '#00c300',
    guidelines: 'http://line.me/en/logo',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.line.svg,
    monoSvg: BRAND_ICON_SVGS.line.monoSvg,
    title: 'LINE',
  },
  linkedin: {
    color: '#0a66c2',
    guidelines: 'https://brand.linkedin.com/policies',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.linkedin.svg,
    monoSvg: BRAND_ICON_SVGS.linkedin.monoSvg,
    title: 'LinkedIn',
  },
  microsoft: {
    color: '#5e5e5e',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.microsoft.svg,
    monoSvg: BRAND_ICON_SVGS.microsoft.monoSvg,
    title: 'Microsoft',
  },
  notion: {
    color: '#000000',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.notion.svg,
    monoSvg: BRAND_ICON_SVGS.notion.monoSvg,
    title: 'Notion',
  },
  reddit: {
    color: '#ff4500',
    guidelines: 'https://www.redditinc.com/brand',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.reddit.svg,
    monoSvg: BRAND_ICON_SVGS.reddit.monoSvg,
    title: 'Reddit',
  },
  slack: {
    color: '#4a154b',
    guidelines: 'https://slack.com/brand-guidelines',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.slack.svg,
    monoSvg: BRAND_ICON_SVGS.slack.monoSvg,
    title: 'Slack',
  },
  spotify: {
    color: '#1db954',
    guidelines:
      'https://developer.spotify.com/documentation/general/design-and-branding/#using-our-logo',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.spotify.svg,
    monoSvg: BRAND_ICON_SVGS.spotify.monoSvg,
    title: 'Spotify',
  },
  tiktok: {
    color: '#000000',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.tiktok.svg,
    monoSvg: BRAND_ICON_SVGS.tiktok.monoSvg,
    title: 'TikTok',
  },
  twitch: {
    color: '#9146ff',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.twitch.svg,
    monoSvg: BRAND_ICON_SVGS.twitch.monoSvg,
    title: 'Twitch',
  },
  twitter: {
    color: '#1da1f2',
    guidelines: 'https://about.x.com/en/who-we-are/brand-toolkit/',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.twitter.svg,
    monoSvg: BRAND_ICON_SVGS.twitter.monoSvg,
    title: 'Twitter',
  },
  zoom: {
    color: '#2d8cff',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.zoom.svg,
    monoSvg: BRAND_ICON_SVGS.zoom.monoSvg,
    title: 'Zoom',
  },
}
