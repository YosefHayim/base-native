import { BRAND_ICON_SVGS } from './brand-icon-svgs'

const BRAND_ICON_NAMES = [
  'amazon',
  'appgallery',
  'apple',
  'bolt',
  'bun',
  'chatgpt',
  'claude',
  'cline',
  'copilot',
  'cursor',
  'deepseek',
  'discord',
  'dribble',
  'dropbox',
  'facebook',
  'figma',
  'galaxy-store',
  'gemini',
  'github',
  'gitlab',
  'google',
  'google-play',
  'grok',
  'kimi',
  'line',
  'linkedin',
  'lovable',
  'meta-ai',
  'microsoft',
  'mistral',
  'notion',
  'npm',
  'perplexity',
  'pnpm',
  'qwen',
  'reddit',
  'slack',
  'spotify',
  'tiktok',
  'twitch',
  'twitter',
  'v0',
  'vscode',
  'yarn',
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

  if (definition == null) {
    throw new Error(`brand icon name is unknown: ${String(name)}`)
  }

  return definition
}

export function listBrandIconNames(): readonly BrandIconName[] {
  return BRAND_ICON_NAMES
}

const SOCIAL_SYMBOL_SOURCE =
  'https://github.com/touchmade/touchmade/blob/9b96727/packages/ui/src/social-button.tsx'
const SIMPLE_ICONS_APPGALLERY_SOURCE =
  'https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/appgallery.svg'
const SIMPLE_ICONS_NPM_SOURCE =
  'https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/npm.svg'
const SIMPLE_ICONS_PNPM_SOURCE =
  'https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/pnpm.svg'
const SIMPLE_ICONS_YARN_SOURCE =
  'https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/yarn.svg'
const SIMPLE_ICONS_BUN_SOURCE =
  'https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/bun.svg'
const OPEN_LOGOS_GOOGLE_PLAY_SOURCE =
  'https://github.com/gilbarbara/logos/blob/main/logos/google-play-icon.svg'
const OPEN_LOGOS_SLACK_SOURCE =
  'https://github.com/gilbarbara/logos/blob/main/logos/slack-icon.svg'
const BOOTSTRAP_ICONS_AMAZON_SOURCE =
  'https://github.com/twbs/icons/blob/main/icons/amazon.svg'
const OPEN_LOGOS_ZOOM_SOURCE =
  'https://github.com/gilbarbara/logos/blob/main/logos/zoom-icon.svg'
const VK_ICONS_GALAXY_STORE_SOURCE =
  'https://commons.wikimedia.org/wiki/File:VK_icons_galaxy_store_button_en_40.svg'
const BRAND_USAGE =
  'Brand assets remain trademarks of their owners; follow the linked guidelines.'
const YARN_LICENSE =
  'CC BY 4.0, copyright the Yarn contributors. The logo remains a trademark.'
const GOOGLE_PLAY_SOURCE =
  'https://partnermarketinghub.withgoogle.com/brands/google-play/visual-identity/primary-logos/'

const SIMPLE_ICONS_FOLDER =
  'https://github.com/simple-icons/simple-icons/blob/16.41.0/icons'
const LOBE_ICONS_FOLDER =
  'https://github.com/lobehub/lobe-icons/blob/master/packages/static-svg/icons'

const brandIconDefinitions: Record<BrandIconName, BrandIconDefinition> = {
  bolt: {
    color: '#000000',
    license: BRAND_USAGE,
    source: 'https://bolt.new/static/favicon.svg',
    svg: BRAND_ICON_SVGS.bolt.svg,
    monoSvg: BRAND_ICON_SVGS.bolt.monoSvg,
    title: 'Bolt',
  },
  chatgpt: {
    color: '#000000',
    guidelines: 'https://openai.com/brand/',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/openai.svg`,
    svg: BRAND_ICON_SVGS.chatgpt.svg,
    monoSvg: BRAND_ICON_SVGS.chatgpt.monoSvg,
    title: 'ChatGPT',
  },
  claude: {
    color: '#d97757',
    license: BRAND_USAGE,
    source: `${SIMPLE_ICONS_FOLDER}/claude.svg`,
    svg: BRAND_ICON_SVGS.claude.svg,
    monoSvg: BRAND_ICON_SVGS.claude.monoSvg,
    title: 'Claude',
  },
  cline: {
    color: '#1c1c24',
    license: BRAND_USAGE,
    source: 'https://cline.bot/assets/branding/logos/cline-icon-dark.svg',
    svg: BRAND_ICON_SVGS.cline.svg,
    monoSvg: BRAND_ICON_SVGS.cline.monoSvg,
    title: 'Cline',
  },
  copilot: {
    color: '#0588f7',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/copilot-color.svg`,
    svg: BRAND_ICON_SVGS.copilot.svg,
    monoSvg: BRAND_ICON_SVGS.copilot.monoSvg,
    title: 'Copilot',
  },
  cursor: {
    color: '#000000',
    guidelines: 'https://cursor.com/brand',
    license: BRAND_USAGE,
    source: `${SIMPLE_ICONS_FOLDER}/cursor.svg`,
    svg: BRAND_ICON_SVGS.cursor.svg,
    monoSvg: BRAND_ICON_SVGS.cursor.monoSvg,
    title: 'Cursor',
  },
  deepseek: {
    color: '#4d6bfe',
    license: BRAND_USAGE,
    source: `${SIMPLE_ICONS_FOLDER}/deepseek.svg`,
    svg: BRAND_ICON_SVGS.deepseek.svg,
    monoSvg: BRAND_ICON_SVGS.deepseek.monoSvg,
    title: 'DeepSeek',
  },
  gemini: {
    color: '#3186ff',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/gemini-color.svg`,
    svg: BRAND_ICON_SVGS.gemini.svg,
    monoSvg: BRAND_ICON_SVGS.gemini.monoSvg,
    title: 'Gemini',
  },
  grok: {
    color: '#000000',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/grok.svg`,
    svg: BRAND_ICON_SVGS.grok.svg,
    monoSvg: BRAND_ICON_SVGS.grok.monoSvg,
    title: 'Grok',
  },
  kimi: {
    color: '#1783ff',
    guidelines: 'https://moonshotai.github.io/Branding-Guide',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/kimi-color.svg`,
    svg: BRAND_ICON_SVGS.kimi.svg,
    monoSvg: BRAND_ICON_SVGS.kimi.monoSvg,
    title: 'Kimi',
  },
  lovable: {
    color: '#fe4230',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/lovable-color.svg`,
    svg: BRAND_ICON_SVGS.lovable.svg,
    monoSvg: BRAND_ICON_SVGS.lovable.monoSvg,
    title: 'Lovable',
  },
  'meta-ai': {
    color: '#aa5aff',
    guidelines: 'https://www.facebook.com/brand/resources/meta/company-brand',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/metaai-color.svg`,
    svg: BRAND_ICON_SVGS['meta-ai'].svg,
    monoSvg: BRAND_ICON_SVGS['meta-ai'].monoSvg,
    title: 'Meta AI',
  },
  mistral: {
    color: '#fa500f',
    license: BRAND_USAGE,
    source: `${LOBE_ICONS_FOLDER}/mistral-color.svg`,
    svg: BRAND_ICON_SVGS.mistral.svg,
    monoSvg: BRAND_ICON_SVGS.mistral.monoSvg,
    title: 'Mistral',
  },
  perplexity: {
    color: '#1fb8cd',
    license: BRAND_USAGE,
    source: `${SIMPLE_ICONS_FOLDER}/perplexity.svg`,
    svg: BRAND_ICON_SVGS.perplexity.svg,
    monoSvg: BRAND_ICON_SVGS.perplexity.monoSvg,
    title: 'Perplexity',
  },
  qwen: {
    color: '#6950ef',
    license: BRAND_USAGE,
    source: `${SIMPLE_ICONS_FOLDER}/qwen.svg`,
    svg: BRAND_ICON_SVGS.qwen.svg,
    monoSvg: BRAND_ICON_SVGS.qwen.monoSvg,
    title: 'Qwen',
  },
  v0: {
    color: '#000000',
    license: BRAND_USAGE,
    source: `${SIMPLE_ICONS_FOLDER}/v0.svg`,
    svg: BRAND_ICON_SVGS.v0.svg,
    monoSvg: BRAND_ICON_SVGS.v0.monoSvg,
    title: 'v0',
  },
  vscode: {
    color: '#007acc',
    guidelines: 'https://code.visualstudio.com/brand',
    license: BRAND_USAGE,
    source:
      'https://github.com/gilbarbara/logos/blob/main/logos/visual-studio-code.svg',
    svg: BRAND_ICON_SVGS.vscode.svg,
    monoSvg: BRAND_ICON_SVGS.vscode.monoSvg,
    title: 'VS Code',
  },
  amazon: {
    color: '#ff9900',
    license: BRAND_USAGE,
    source: BOOTSTRAP_ICONS_AMAZON_SOURCE,
    svg: BRAND_ICON_SVGS.amazon.svg,
    monoSvg: BRAND_ICON_SVGS.amazon.monoSvg,
    title: 'Amazon',
  },
  appgallery: {
    color: '#ff0000',
    guidelines: 'https://consumer.huawei.com/en/mobileservices/appgallery/',
    license: BRAND_USAGE,
    source: SIMPLE_ICONS_APPGALLERY_SOURCE,
    svg: BRAND_ICON_SVGS.appgallery.svg,
    monoSvg: BRAND_ICON_SVGS.appgallery.monoSvg,
    title: 'AppGallery',
  },
  apple: {
    color: '#000000',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.apple.svg,
    monoSvg: BRAND_ICON_SVGS.apple.monoSvg,
    title: 'Apple',
  },
  bun: {
    color: '#000000',
    guidelines: 'https://bun.sh/press-kit',
    license: BRAND_USAGE,
    source: SIMPLE_ICONS_BUN_SOURCE,
    svg: BRAND_ICON_SVGS.bun.svg,
    monoSvg: BRAND_ICON_SVGS.bun.monoSvg,
    title: 'Bun',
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
  'galaxy-store': {
    color: '#fb0d75',
    guidelines: 'https://developer.samsung.com/galaxy-store/gsb-promotion.html',
    license: BRAND_USAGE,
    source: VK_ICONS_GALAXY_STORE_SOURCE,
    svg: BRAND_ICON_SVGS['galaxy-store'].svg,
    monoSvg: BRAND_ICON_SVGS['galaxy-store'].monoSvg,
    title: 'Galaxy Store',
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
    source: OPEN_LOGOS_GOOGLE_PLAY_SOURCE,
    svg: BRAND_ICON_SVGS['google-play'].svg,
    monoSvg: BRAND_ICON_SVGS['google-play'].monoSvg,
    title: 'Google Play',
  },
  line: {
    color: '#06c755',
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
  npm: {
    color: '#cb3837',
    guidelines: 'https://docs.npmjs.com/policies/logos-and-usage',
    license: BRAND_USAGE,
    source: SIMPLE_ICONS_NPM_SOURCE,
    svg: BRAND_ICON_SVGS.npm.svg,
    monoSvg: BRAND_ICON_SVGS.npm.monoSvg,
    title: 'npm',
  },
  pnpm: {
    color: '#f69220',
    license: BRAND_USAGE,
    source: SIMPLE_ICONS_PNPM_SOURCE,
    svg: BRAND_ICON_SVGS.pnpm.svg,
    monoSvg: BRAND_ICON_SVGS.pnpm.monoSvg,
    title: 'pnpm',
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
    source: OPEN_LOGOS_SLACK_SOURCE,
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
    color: '#000000',
    guidelines: 'https://about.x.com/en/who-we-are/brand-toolkit/',
    license: BRAND_USAGE,
    source: SOCIAL_SYMBOL_SOURCE,
    svg: BRAND_ICON_SVGS.twitter.svg,
    monoSvg: BRAND_ICON_SVGS.twitter.monoSvg,
    title: 'Twitter',
  },
  yarn: {
    color: '#2c8ebb',
    guidelines: 'https://github.com/yarnpkg/assets',
    license: YARN_LICENSE,
    source: SIMPLE_ICONS_YARN_SOURCE,
    svg: BRAND_ICON_SVGS.yarn.svg,
    monoSvg: BRAND_ICON_SVGS.yarn.monoSvg,
    title: 'Yarn',
  },
  zoom: {
    color: '#0b5cff',
    license: BRAND_USAGE,
    source: OPEN_LOGOS_ZOOM_SOURCE,
    svg: BRAND_ICON_SVGS.zoom.svg,
    monoSvg: BRAND_ICON_SVGS.zoom.monoSvg,
    title: 'Zoom',
  },
}
