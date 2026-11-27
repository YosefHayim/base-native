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
  source: string
  svg: string
  title: string
}

export function readBrandIconDefinition(name: BrandIconName): BrandIconDefinition {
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

const SIMPLE_ICONS_LICENSE =
  'https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md'
const GOOGLE_PLAY_SOURCE =
  'https://partnermarketinghub.withgoogle.com/brands/google-play/visual-identity/primary-logos/'

const brandIconDefinitions: Record<BrandIconName, BrandIconDefinition> = {
  amazon: {
    color: '#ff9900',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://worldvectorlogo.com/logo/amazon-icon',
    svg: BRAND_ICON_SVGS.amazon,
    title: 'Amazon',
  },
  apple: {
    color: '#000000',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://www.apple.com',
    svg: BRAND_ICON_SVGS.apple,
    title: 'Apple',
  },
  discord: {
    color: '#5865f2',
    guidelines: 'https://discord.com/branding',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://discord.com/branding',
    svg: BRAND_ICON_SVGS.discord,
    title: 'Discord',
  },
  dribble: {
    color: '#ea4c89',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://dribbble.com/branding',
    svg: BRAND_ICON_SVGS.dribble,
    title: 'Dribbble',
  },
  dropbox: {
    color: '#0061ff',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://www.dropbox.com/branding',
    svg: BRAND_ICON_SVGS.dropbox,
    title: 'Dropbox',
  },
  facebook: {
    color: '#1877f2',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://en.facebookbrand.com/',
    svg: BRAND_ICON_SVGS.facebook,
    title: 'Facebook',
  },
  figma: {
    color: '#f24e1e',
    guidelines: 'https://www.figma.com/using-the-figma-brand/',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://www.figma.com/using-the-figma-brand/',
    svg: BRAND_ICON_SVGS.figma,
    title: 'Figma',
  },
  github: {
    color: '#181717',
    guidelines: 'https://github.com/logos',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://github.com/logos',
    svg: BRAND_ICON_SVGS.github,
    title: 'GitHub',
  },
  gitlab: {
    color: '#fc6d26',
    guidelines:
      'https://about.gitlab.com/handbook/marketing/corporate-marketing/brand-activation/trademark-guidelines/',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://about.gitlab.com/press/press-kit/',
    svg: BRAND_ICON_SVGS.gitlab,
    title: 'GitLab',
  },
  google: {
    color: '#4285f4',
    guidelines: 'https://about.google/brand-resource-center/brand-elements/',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://partnermarketinghub.withgoogle.com/',
    svg: BRAND_ICON_SVGS.google,
    title: 'Google',
  },
  'google-play': {
    color: '#414141',
    guidelines: GOOGLE_PLAY_SOURCE,
    license: SIMPLE_ICONS_LICENSE,
    source: GOOGLE_PLAY_SOURCE,
    svg: BRAND_ICON_SVGS['google-play'],
    title: 'Google Play',
  },
  line: {
    color: '#00c300',
    guidelines: 'http://line.me/en/logo',
    license: SIMPLE_ICONS_LICENSE,
    source: 'http://line.me/en/logo',
    svg: BRAND_ICON_SVGS.line,
    title: 'LINE',
  },
  linkedin: {
    color: '#0a66c2',
    guidelines: 'https://brand.linkedin.com/policies',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://brand.linkedin.com',
    svg: BRAND_ICON_SVGS.linkedin,
    title: 'LinkedIn',
  },
  microsoft: {
    color: '#5e5e5e',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://developer.microsoft.com',
    svg: BRAND_ICON_SVGS.microsoft,
    title: 'Microsoft',
  },
  notion: {
    color: '#000000',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://www.notion.so/',
    svg: BRAND_ICON_SVGS.notion,
    title: 'Notion',
  },
  reddit: {
    color: '#ff4500',
    guidelines: 'https://www.redditinc.com/brand',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://www.redditinc.com/brand',
    svg: BRAND_ICON_SVGS.reddit,
    title: 'Reddit',
  },
  slack: {
    color: '#4a154b',
    guidelines: 'https://slack.com/brand-guidelines',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://slack.com/brand-guidelines',
    svg: BRAND_ICON_SVGS.slack,
    title: 'Slack',
  },
  spotify: {
    color: '#1db954',
    guidelines:
      'https://developer.spotify.com/documentation/general/design-and-branding/#using-our-logo',
    license: SIMPLE_ICONS_LICENSE,
    source:
      'https://developer.spotify.com/documentation/general/design-and-branding/#using-our-logo',
    svg: BRAND_ICON_SVGS.spotify,
    title: 'Spotify',
  },
  tiktok: {
    color: '#000000',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://tiktok.com',
    svg: BRAND_ICON_SVGS.tiktok,
    title: 'TikTok',
  },
  twitch: {
    color: '#9146ff',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://brand.twitch.tv',
    svg: BRAND_ICON_SVGS.twitch,
    title: 'Twitch',
  },
  twitter: {
    color: '#1da1f2',
    guidelines: 'https://about.x.com/en/who-we-are/brand-toolkit/',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://about.x.com/en/who-we-are/brand-toolkit/',
    svg: BRAND_ICON_SVGS.twitter,
    title: 'Twitter',
  },
  zoom: {
    color: '#2d8cff',
    license: SIMPLE_ICONS_LICENSE,
    source: 'https://zoom.us/brandguidelines',
    svg: BRAND_ICON_SVGS.zoom,
    title: 'Zoom',
  },
}
