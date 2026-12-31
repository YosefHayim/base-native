import { describe, expect, test } from 'vitest'
import {
  type BrandIconName,
  listBrandIconNames,
  readBrandIconDefinition,
} from './brand-icon-registry'
import { BRAND_ICON_PATHS, BRAND_ICON_SVGS } from './brand-icon-svgs'

type BrandPathKey = keyof typeof BRAND_ICON_PATHS

const PATH_KEYS_BY_BRAND: Record<BrandIconName, readonly BrandPathKey[]> = {
  bolt: ['boltPlatePath', 'boltLetterPath'],
  chatgpt: ['chatgptPath'],
  claude: ['claudePath'],
  cline: ['clinePath'],
  copilot: [
    'copilotUpperPath',
    'copilotUpperPath',
    'copilotLowerPath',
    'copilotLowerPath',
  ],
  cursor: ['cursorPath'],
  deepseek: ['deepseekPath'],
  gemini: ['geminiPath', 'geminiPath', 'geminiPath', 'geminiPath'],
  grok: ['grokPath'],
  kimi: ['kimiDotPath', 'kimiLetterPath'],
  lovable: ['lovablePath'],
  'meta-ai': [
    'metaAiTopPath',
    'metaAiUpperRightPath',
    'metaAiUpperLeftPath',
    'metaAiLeftPath',
    'metaAiRightPath',
    'metaAiLowerLeftPath',
    'metaAiLowerRightPath',
  ],
  mistral: [
    'mistralYellowPath',
    'mistralLightOrangePath',
    'mistralOrangePath',
    'mistralDarkOrangePath',
    'mistralRedPath',
  ],
  perplexity: ['perplexityPath'],
  qwen: ['qwenPath'],
  v0: ['v0Path'],
  vscode: [
    'vscodeOutlinePath',
    'vscodeUpperPath',
    'vscodeLowerPath',
    'vscodeRightPath',
  ],
  amazon: ['amazonWordPath', 'amazonSmilePath', 'amazonArrowPath'],
  appgallery: ['appGalleryBackPath', 'appGalleryPath'],
  apple: ['applePath'],
  bun: ['bunPath'],
  discord: ['discordPath'],
  dribble: ['dribbleCirclePath', 'dribbleMarkPath'],
  dropbox: ['dropboxPath'],
  facebook: ['facebookPath'],
  figma: [
    'figmaGreenPath',
    'figmaPurplePath',
    'figmaRedPath',
    'figmaOrangePath',
    'figmaBluePath',
  ],
  'galaxy-store': ['galaxyStorePlatePath', 'galaxyStoreBagPath'],
  github: ['githubPath'],
  gitlab: ['gitlabPath'],
  google: [
    'googleBluePath',
    'googleGreenPath',
    'googleYellowPath',
    'googleRedPath',
  ],
  'google-play': [
    'googlePlayRedPath',
    'googlePlayYellowPath',
    'googlePlayBluePath',
    'googlePlayGreenPath',
  ],
  line: ['linePath'],
  linkedin: ['linkedinPath'],
  microsoft: [
    'microsoftRedPath',
    'microsoftGreenPath',
    'microsoftBluePath',
    'microsoftYellowPath',
  ],
  notion: ['notionPath'],
  npm: ['npmPath'],
  pnpm: ['pnpmPath'],
  reddit: ['redditPath'],
  slack: ['slackRedPath', 'slackBluePath', 'slackGreenPath', 'slackYellowPath'],
  spotify: ['spotifyPath'],
  tiktok: ['tiktokPath', 'tiktokPath', 'tiktokPath'],
  twitch: ['twitchPath'],
  twitter: ['twitterPath'],
  yarn: ['yarnPath'],
  zoom: ['zoomPlatePath', 'zoomLetterPath'],
}

// These logos have a shape of their own for one color.
const ONE_COLOR_PATHS: Partial<Record<BrandIconName, string>> = {
  appgallery: BRAND_ICON_PATHS.appGalleryPath,
  dribble: BRAND_ICON_PATHS.dribbleMarkPath,
  figma: BRAND_ICON_PATHS.figmaOutlinePath,
  'galaxy-store': `${BRAND_ICON_PATHS.galaxyStorePlatePath}${BRAND_ICON_PATHS.galaxyStoreBagPath}`,
  'google-play': BRAND_ICON_PATHS.googlePlayOneColorPath,
  bolt: BRAND_ICON_PATHS.boltLetterPath,
  vscode: BRAND_ICON_PATHS.vscodeOutlinePath,
  zoom: `${BRAND_ICON_PATHS.zoomPlatePath}${BRAND_ICON_PATHS.zoomLetterPath}`,
}

const EXPECTED_VIEW_BOXES: Record<BrandIconName, string> = {
  bolt: '0 0 16 16',
  chatgpt: '0 0 24 24',
  claude: '0 0 24 24',
  cline: '0 0 112 112',
  copilot: '0 0 24 24',
  cursor: '0 0 24 24',
  deepseek: '0 0 24 24',
  gemini: '0 0 24 24',
  grok: '0 0 24 24',
  kimi: '0 0 24 24',
  lovable: '0 0 24 24',
  'meta-ai': '0 0 24 24',
  mistral: '0 0 24 24',
  perplexity: '0 0 24 24',
  qwen: '0 0 24 24',
  v0: '0 0 24 24',
  vscode: '0 0 256 254',
  amazon: '0 0 16 16',
  appgallery: '0 0 24 24',
  apple: '0 0 24 24',
  bun: '0 0 24 24',
  discord: '0 0 24 24',
  dribble: '0 0 24 24',
  dropbox: '0 0 24 24',
  facebook: '0 0 24 24',
  figma: '0 0 24 24',
  'galaxy-store': '8 8 24 24',
  github: '0 0 24 24',
  gitlab: '0 0 24 24',
  google: '0 0 24 24',
  'google-play': '-13.5 0 283 283',
  line: '0 0 24 24',
  linkedin: '0 0 24 24',
  microsoft: '0 0 24 24',
  notion: '0 0 24 24',
  npm: '0 0 24 24',
  pnpm: '0 0 24 24',
  reddit: '0 0 24 24',
  slack: '0 0 256 256',
  spotify: '0 0 24 24',
  tiktok: '-1.4 -1.4 26.8 26.8',
  twitch: '0 0 24 24',
  twitter: '0 0 24 24',
  yarn: '0 0 24 24',
  zoom: '0 0 256 256',
}

const ONE_COLOR_VIEW_BOXES: Partial<Record<BrandIconName, string>> = {
  bolt: '3 3 10 10',
  'google-play': '0 0 24 24',
  tiktok: '0 0 24 24',
}

const EXPECTED_FILLS: Record<BrandIconName, readonly (string | null)[]> = {
  bolt: ['#000000', '#FFFFFF'],
  chatgpt: [null],
  claude: ['#D97757'],
  cline: [null],
  copilot: [
    'url(#brand-shade-upper)',
    'url(#brand-shade-upper-light)',
    'url(#brand-shade-lower)',
    'url(#brand-shade-lower-light)',
  ],
  cursor: [null],
  deepseek: ['#4D6BFE'],
  gemini: [
    '#3186FF',
    'url(#brand-shade-green)',
    'url(#brand-shade-red)',
    'url(#brand-shade-yellow)',
  ],
  grok: [null],
  kimi: ['#1783FF', null],
  lovable: ['url(#brand-shade-heart)'],
  'meta-ai': [
    'url(#brand-shade-top)',
    'url(#brand-shade-upper-right)',
    'url(#brand-shade-upper-left)',
    'url(#brand-shade-left)',
    'url(#brand-shade-right)',
    'url(#brand-shade-lower-left)',
    'url(#brand-shade-lower-right)',
  ],
  mistral: ['#FFD700', '#FFAF00', '#FF8205', '#FA500F', '#E10500'],
  perplexity: ['#1FB8CD'],
  qwen: ['#6950EF'],
  v0: [null],
  vscode: ['#FFFFFF', '#0065A9', '#007ACC', '#1F9CF0'],
  amazon: [null, '#FF9900', '#FF9900'],
  appgallery: ['#FFFFFF', '#FF0000'],
  apple: [null],
  bun: [null],
  discord: ['#5865F2'],
  dribble: ['#EA4C89', '#C32361'],
  dropbox: ['#0061FF'],
  facebook: ['#1877F2'],
  figma: ['#24CB71', '#874FFF', '#FF3737', '#FF7237', '#00B6FF'],
  'galaxy-store': ['url(#brand-shade)', '#FFFFFF'],
  github: [null],
  gitlab: ['#FC6D26'],
  google: ['#4285F4', '#34A853', '#FBBC04', '#EA4335'],
  'google-play': ['#EA4335', '#FBBC04', '#4285F4', '#34A853'],
  line: ['#06C755'],
  linkedin: ['#0A66C2'],
  microsoft: ['#F25022', '#7FBA00', '#00A4EF', '#FFB900'],
  notion: [null],
  npm: ['#CB3837'],
  pnpm: ['#F69220'],
  reddit: ['#FF4500'],
  slack: ['#E01E5A', '#36C5F0', '#2EB67D', '#ECB22E'],
  spotify: ['#1DB954'],
  tiktok: ['#25F4EE', '#FE2C55', null],
  twitch: ['#9146FF'],
  twitter: [null],
  yarn: ['#2C8EBB'],
  zoom: ['#0B5CFF', '#FFFFFF'],
}

const PATH_DIGEST = 'f9cc62ef'

function readViewBox(svg: string): string | null {
  return svg.match(/viewBox="([^"]+)"/)?.[1] ?? null
}

function readPathTags(svg: string): readonly string[] {
  return svg.match(/<path[^>]*\/>/g) ?? []
}

function readAttribute(tag: string, name: string): string | null {
  return tag.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1] ?? null
}

function readSourcePaths(name: BrandIconName): readonly string[] {
  return PATH_KEYS_BY_BRAND[name].map(function readSourcePath(key) {
    return BRAND_ICON_PATHS[key]
  })
}

function readMonoPaths(name: BrandIconName): readonly string[] {
  const oneColorPath = ONE_COLOR_PATHS[name]

  if (oneColorPath != null) {
    return [oneColorPath]
  }

  return [...new Set(readSourcePaths(name))]
}

function readCanonicalSourcePaths(): string {
  const entries = listBrandIconNames().map(function readBrand(name) {
    return [name, readSourcePaths(name)]
  })

  return JSON.stringify(entries)
}

// FNV-1a keeps this test self-contained: the package has no Node types.
function readDigest(value: string): string {
  let hash = 0x811c9dc5

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }

  return hash.toString(16).padStart(8, '0')
}

function listsEverySocialPlatformStoreAndPackageManager() {
  const names = listBrandIconNames()

  expect(new Set(names).size).toBe(names.length)
  expect(names).toContain('google')
  expect(names).toContain('google-play')
  expect(names).toContain('galaxy-store')
  expect(names).toContain('appgallery')
  expect(names).toContain('tiktok')
  expect(names).toEqual(expect.arrayContaining(['npm', 'pnpm', 'yarn', 'bun']))
}

function givesEveryBrandAViewBoxAndProvenance() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)

    expect(definition.title.length).toBeGreaterThan(0)
    expect(definition.source.startsWith('https://')).toBe(true)
    expect(definition.license?.length).toBeGreaterThan(0)
    expect(definition.color).toMatch(/^#[0-9a-f]{6}$/)
  }
}

function usesTheRegisteredSymbolForEveryBrand() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)

    expect(definition.svg).toBe(BRAND_ICON_SVGS[name].svg)
    expect(definition.monoSvg).toBe(BRAND_ICON_SVGS[name].monoSvg)
    expect(definition.svg).toContain('<svg')
    expect(definition.svg).toContain('<path')
    expect(definition).not.toHaveProperty('path')
    expect(definition).not.toHaveProperty('paths')
  }
}

function keepsTheOriginalViewBoxes() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)
    const expected = EXPECTED_VIEW_BOXES[name]

    expect(readViewBox(definition.svg)).toBe(expected)
    expect(readViewBox(definition.monoSvg)).toBe(
      ONE_COLOR_VIEW_BOXES[name] ?? expected,
    )
  }
}

function keepsTheSourcePathsByteForByte() {
  expect(readDigest(readCanonicalSourcePaths())).toBe(PATH_DIGEST)

  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)
    const paths = readPathTags(definition.svg)
    const data = paths.map(function readData(tag) {
      return readAttribute(tag, 'd')
    })

    expect(data).toEqual(readSourcePaths(name))
  }
}

function keepsTheOriginalColorLayout() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)
    const fills = readPathTags(definition.svg).map(function readFill(tag) {
      return readAttribute(tag, 'fill')
    })

    expect(fills).toEqual(EXPECTED_FILLS[name])
  }
}

function keepsMonoGeometryWithoutEmbeddedFills() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)
    const paths = readPathTags(definition.monoSvg)
    const data = paths.map(function readData(tag) {
      return readAttribute(tag, 'd')
    })

    expect(data).toEqual(readMonoPaths(name))

    for (const path of paths) {
      expect(path).not.toMatch(/\sfill=/)
    }
  }
}

function keepsSpecialPathAttributes() {
  const tiktok = readBrandIconDefinition('tiktok').svg
  const dribbleMono = readBrandIconDefinition('dribble').monoSvg
  const twitter = readBrandIconDefinition('twitter').svg
  const galaxyStore = readBrandIconDefinition('galaxy-store')

  expect(tiktok).toContain('transform="translate(-0.8 0.45)"')
  expect(tiktok).toContain('transform="translate(0.8 -0.45)"')
  expect(twitter).toContain('fill-rule="evenodd"')
  expect(dribbleMono).toContain('fill-rule="evenodd"')
  expect(galaxyStore.svg).toContain('fill-rule="evenodd"')
  expect(galaxyStore.monoSvg).toContain('fill-rule="evenodd"')
}

function throwsWhenTheNameIsUnknown() {
  const unknown = 'not-a-brand' as BrandIconName

  expect(function readUnknownBrand() {
    readBrandIconDefinition(unknown)
  }).toThrow('brand icon name is unknown')
}

function describeListBrandIconNames() {
  test(
    'lists every social platform, app store and package manager',
    listsEverySocialPlatformStoreAndPackageManager,
  )
  test(
    'gives every brand a viewBox and provenance',
    givesEveryBrandAViewBoxAndProvenance,
  )
  test(
    'uses the registered symbol for every brand',
    usesTheRegisteredSymbolForEveryBrand,
  )
  test('keeps the original viewBoxes', keepsTheOriginalViewBoxes)
  test('keeps the source paths byte for byte', keepsTheSourcePathsByteForByte)
  test('keeps the original color layout', keepsTheOriginalColorLayout)
  test(
    'keeps mono geometry without embedded fills',
    keepsMonoGeometryWithoutEmbeddedFills,
  )
  test('keeps special path attributes', keepsSpecialPathAttributes)
}

function describeReadBrandIconDefinition() {
  test('throws when the name is unknown', throwsWhenTheNameIsUnknown)
}

describe('listBrandIconNames', describeListBrandIconNames)
describe('readBrandIconDefinition', describeReadBrandIconDefinition)
