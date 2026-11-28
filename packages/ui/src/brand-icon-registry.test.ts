import { describe, expect, test } from 'vitest'
import {
  type BrandIconName,
  listBrandIconNames,
  readBrandIconDefinition,
} from './brand-icon-registry'
import { BRAND_ICON_PATHS, BRAND_ICON_SVGS } from './brand-icon-svgs'
import { readStoreGlyphDefinition } from './mobile-app-store-registry'

type BrandPathKey = keyof typeof BRAND_ICON_PATHS

const PATH_KEYS_BY_BRAND: Record<BrandIconName, readonly BrandPathKey[]> = {
  amazon: ['amazonWordPath', 'amazonSmilePath', 'amazonArrowPath'],
  apple: ['applePath'],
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
  github: ['githubPath'],
  gitlab: ['gitlabPath'],
  google: [
    'googleBluePath',
    'googleGreenPath',
    'googleYellowPath',
    'googleRedPath',
  ],
  'google-play': [],
  line: ['linePath'],
  linkedin: ['linkedinPath'],
  microsoft: [
    'microsoftRedPath',
    'microsoftGreenPath',
    'microsoftBluePath',
    'microsoftYellowPath',
  ],
  notion: ['notionPath'],
  reddit: ['redditPath'],
  slack: ['slackRedPath', 'slackBluePath', 'slackGreenPath', 'slackYellowPath'],
  spotify: ['spotifyPath'],
  tiktok: ['tiktokPath', 'tiktokPath', 'tiktokPath'],
  twitch: ['twitchPath'],
  twitter: ['twitterPath'],
  zoom: ['zoomPath'],
}

const EXPECTED_VIEW_BOXES: Record<BrandIconName, string> = {
  amazon: '0 0 16 16',
  apple: '0 0 24 24',
  discord: '0 0 24 24',
  dribble: '0 0 24 24',
  dropbox: '0 0 24 24',
  facebook: '0 0 24 24',
  figma: '0 0 24 24',
  github: '0 0 24 24',
  gitlab: '0 0 24 24',
  google: '0 0 24 24',
  'google-play': '0 0 24 24',
  line: '0 0 24 24',
  linkedin: '0 0 24 24',
  microsoft: '0 0 24 24',
  notion: '0 0 24 24',
  reddit: '0 0 24 24',
  slack: '0 0 256 256',
  spotify: '0 0 24 24',
  tiktok: '-1.4 -1.4 26.8 26.8',
  twitch: '0 0 24 24',
  twitter: '0 0 24 24',
  zoom: '0 0 24 24',
}

const EXPECTED_FILLS: Record<BrandIconName, readonly (string | null)[]> = {
  amazon: [null, '#FF9900', '#FF9900'],
  apple: [null],
  discord: ['#5865F2'],
  dribble: ['#EA4C89', '#C32361'],
  dropbox: ['#0061FF'],
  facebook: ['#1877F2'],
  figma: ['#24CB71', '#874FFF', '#FF3737', '#FF7237', '#00B6FF'],
  github: [null],
  gitlab: ['#FC6D26'],
  google: ['#4285F4', '#34A853', '#FBBC04', '#EA4335'],
  'google-play': [null, null, null, null],
  line: ['#06C755'],
  linkedin: ['#0A66C2'],
  microsoft: ['#F25022', '#7FBA00', '#00A4EF', '#FFB900'],
  notion: [null],
  reddit: ['#FF4500'],
  slack: ['#E01E5A', '#36C5F0', '#2EB67D', '#ECB22E'],
  spotify: ['#1DB954'],
  tiktok: ['#25F4EE', '#FE2C55', '#010101'],
  twitch: ['#9146FF'],
  twitter: [null],
  zoom: ['#0B5CFF'],
}

const PATH_DIGEST = '2e33c697'

function readViewBox(svg: string): string | null {
  return svg.match(/viewBox="([^"]+)"/)?.[1] ?? null
}

function readPathTags(svg: string): readonly string[] {
  return svg.match(/<path[^>]*\/>/g) ?? []
}

function readAttribute(tag: string, name: string): string | null {
  return tag.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1] ?? null
}

function readPlayPaths(): readonly string[] {
  const shapes = readStoreGlyphDefinition('google-play').shapes

  return shapes.map(function readPlayPath(shape) {
    const isPath = shape.kind === 'path'

    if (isPath == false) {
      throw new Error('google-play brand icon needs a path glyph')
    }

    return shape.d
  })
}

function readSourcePaths(name: BrandIconName): readonly string[] {
  if (name === 'google-play') {
    return readPlayPaths()
  }

  return PATH_KEYS_BY_BRAND[name].map(function readSourcePath(key) {
    return BRAND_ICON_PATHS[key]
  })
}

function readMonoPaths(name: BrandIconName): readonly string[] {
  const sourcePaths = readSourcePaths(name)

  if (name === 'dribble') {
    return [BRAND_ICON_PATHS.dribbleMarkPath]
  }

  return [...new Set(sourcePaths)]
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

function listsEverySocialPlatformAndGooglePlay() {
  const names = listBrandIconNames()

  expect(new Set(names).size).toBe(names.length)
  expect(names).toContain('google')
  expect(names).toContain('google-play')
  expect(names).toContain('tiktok')
}

function givesEveryBrandAViewBoxAndProvenance() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)

    expect(definition.title.length).toBeGreaterThan(0)
    expect(definition.source).toMatch(
      /^https:\/\/github\.com\/YosefHayim\/base-native\/blob\/9b96727\/packages\/ui\/src\//,
    )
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
      name === 'tiktok' ? '0 0 24 24' : expected,
    )
  }
}

function keepsThePreRefactorPathDataByteForByte() {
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
  const playMono = readBrandIconDefinition('google-play').monoSvg
  const playPaths = readPathTags(playMono)

  expect(tiktok).toContain('transform="translate(-0.8 0.45)"')
  expect(tiktok).toContain('transform="translate(0.8 -0.45)"')
  expect(twitter).toContain('fill-rule="evenodd"')
  expect(dribbleMono).toContain('fill-rule="evenodd"')
  expect(
    playPaths.map(function readOpacity(tag) {
      return readAttribute(tag, 'fill-opacity')
    }),
  ).toEqual(['0.45', '0.7', '0.9', null])
}

function throwsWhenTheNameIsUnknown() {
  const unknown = 'not-a-brand' as BrandIconName

  expect(function readUnknownBrand() {
    readBrandIconDefinition(unknown)
  }).toThrow('brand icon name is unknown')
}

function describeListBrandIconNames() {
  test(
    'lists every social platform and Google Play',
    listsEverySocialPlatformAndGooglePlay,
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
  test(
    'keeps the pre-refactor path data byte for byte',
    keepsThePreRefactorPathDataByteForByte,
  )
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
