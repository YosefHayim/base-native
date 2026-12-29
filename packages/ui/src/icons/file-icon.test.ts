import { describe, expect, test } from 'vitest'

import {
  listFileIconKinds,
  readFileArtwork,
  readFileIconSide,
} from './file-icon'

const TONES = ['default', 'gray', 'solid'] as const

const KINDS_APPS_ALREADY_USE = [
  'audio',
  'code',
  'document',
  'empty',
  'folder',
  'image',
  'img',
  'spreadsheets',
  'video',
  'video-01',
  'video-02',
  'aep',
  'ai',
  'avi',
  'css',
  'csv',
  'dmg',
  'doc',
  'docx',
  'eps',
  'exe',
  'fig',
  'gif',
  'html',
  'indd',
  'java',
  'jpeg',
  'jpg',
  'js',
  'json',
  'mkv',
  'mp3',
  'mp4',
  'mpeg',
  'pdf',
  'pdf-simple',
  'png',
  'ppt',
  'pptx',
  'psd',
  'rar',
  'rss',
  'sql',
  'svg',
  'tiff',
  'txt',
  'wav',
  'webp',
  'xls',
  'xlsx',
  'xml',
  'zip',
]

function returnsNullWhenTheKindIsUnknown() {
  const artwork = readFileArtwork('not-a-kind', 'default')

  expect(artwork).toBeNull()
}

function returnsThePdfIcon() {
  const artwork = readFileArtwork('pdf', 'default')

  expect(artwork?.startsWith('<svg')).toBe(true)
}

function keepsGrayDifferentFromDefault() {
  const plain = readFileArtwork('pdf', 'default')
  const gray = readFileArtwork('pdf', 'gray')

  expect(gray).not.toBeNull()
  expect(gray).not.toBe(plain)
}

function returnsTheSmallSide() {
  expect(readFileIconSide('sm')).toBe(24)
}

function returnsTheMediumSide() {
  expect(readFileIconSide('md')).toBe(40)
}

function returnsTheLargeSide() {
  expect(readFileIconSide('lg')).toBe(48)
}

function returnsTheExtraLargeSide() {
  expect(readFileIconSide('xl')).toBe(64)
}

function listsTheRegisteredKinds() {
  const kinds = listFileIconKinds()

  expect(kinds).toEqual(KINDS_APPS_ALREADY_USE)
}

function keepsThreeTonesForEveryKind() {
  for (const kind of listFileIconKinds()) {
    for (const tone of TONES) {
      expect(readFileArtwork(kind, tone)?.startsWith('<svg')).toBe(true)
    }
  }
}

function usesNoIdsInTheDrawings() {
  for (const kind of listFileIconKinds()) {
    for (const tone of TONES) {
      expect(readFileArtwork(kind, tone)).not.toContain(' id=')
    }
  }
}

function takesTheColorsOfTheDesign() {
  const darkSheet = readFileArtwork('pdf', 'default', {
    sheet: '#09090b',
    edge: '#52525b',
    ink: '#a1a1aa',
    graySheet: '#27272a',
    grayPaint: '#a1a1aa',
    grayInk: '#09090b',
  })

  expect(darkSheet).toContain('#09090b')
  expect(darkSheet).not.toContain('fill="#ffffff"')
}

function describeReadFileArtwork() {
  test('returns null when the kind is unknown', returnsNullWhenTheKindIsUnknown)
  test('returns the pdf icon', returnsThePdfIcon)
  test(
    'keeps gray different from the default tone',
    keepsGrayDifferentFromDefault,
  )
  test('keeps every kind apps already use', listsTheRegisteredKinds)
  test('keeps three tones for every kind', keepsThreeTonesForEveryKind)
  test('uses no ids, so many files fit on one screen', usesNoIdsInTheDrawings)
  test('takes the colors of the design', takesTheColorsOfTheDesign)
}

function describeReadFileIconSide() {
  test('returns the small side', returnsTheSmallSide)
  test('returns the medium side', returnsTheMediumSide)
  test('returns the large side', returnsTheLargeSide)
  test('returns the extra large side', returnsTheExtraLargeSide)
}

describe('readFileArtwork', describeReadFileArtwork)
describe('readFileIconSide', describeReadFileIconSide)
