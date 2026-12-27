import { drawWord } from './file-icon-letters'
import { type FileSign, fileSigns } from './file-icon-signs'

export type FileIconTone = 'default' | 'gray' | 'solid'

export interface FileIconColors {
  sheet: string
  edge: string
  ink: string
  graySheet: string
  grayPaint: string
  grayInk: string
}

interface FileKind {
  sign: FileSign | null
  paint: string
  word?: string
}

interface ToneColors {
  sheet: string
  edge: string
  fold: string
  foldEdge: string
  paint: string
  signOnSheet: string
  signOnPaint: string
}

const paints = {
  text: '#5b6472',
  document: '#2a62d9',
  table: '#14805a',
  slides: '#c8501a',
  signed: '#cf3a34',
  picture: '#7a4fd6',
  drawing: '#a63fae',
  motion: '#5747cf',
  video: '#3f56cc',
  sound: '#c93a72',
  code: '#0f7a8a',
  data: '#36718f',
  app: '#53618a',
  archive: '#946212',
}

const fileKinds: Readonly<Record<string, FileKind>> = {
  audio: { sign: 'note', paint: paints.sound },
  code: { sign: 'code', paint: paints.code },
  document: { sign: 'lines', paint: paints.document },
  empty: { sign: null, paint: paints.text },
  folder: { sign: 'folder', paint: paints.document },
  image: { sign: 'picture', paint: paints.picture },
  img: { sign: 'picture', paint: paints.picture, word: 'IMG' },
  spreadsheets: { sign: 'table', paint: paints.table },
  video: { sign: 'camera', paint: paints.video },
  'video-01': { sign: 'film', paint: paints.video },
  'video-02': { sign: 'play', paint: paints.video },
  aep: { sign: 'keys', paint: paints.motion, word: 'AEP' },
  ai: { sign: 'curve', paint: paints.slides, word: 'AI' },
  avi: { sign: 'play', paint: paints.video, word: 'AVI' },
  css: { sign: 'hash', paint: paints.code, word: 'CSS' },
  csv: { sign: 'table', paint: paints.table, word: 'CSV' },
  dmg: { sign: 'drive', paint: paints.app, word: 'DMG' },
  doc: { sign: 'lines', paint: paints.document, word: 'DOC' },
  docx: { sign: 'lines', paint: paints.document, word: 'DOCX' },
  eps: { sign: 'curve', paint: paints.drawing, word: 'EPS' },
  exe: { sign: 'window', paint: paints.app, word: 'EXE' },
  fig: { sign: 'handles', paint: paints.drawing, word: 'FIG' },
  gif: { sign: 'picture', paint: paints.picture, word: 'GIF' },
  html: { sign: 'code', paint: paints.code, word: 'HTML' },
  indd: { sign: 'layout', paint: paints.drawing, word: 'INDD' },
  java: { sign: 'braces', paint: paints.code, word: 'JAVA' },
  jpeg: { sign: 'picture', paint: paints.picture, word: 'JPEG' },
  jpg: { sign: 'picture', paint: paints.picture, word: 'JPG' },
  js: { sign: 'braces', paint: paints.code, word: 'JS' },
  json: { sign: 'braces', paint: paints.data, word: 'JSON' },
  mkv: { sign: 'play', paint: paints.video, word: 'MKV' },
  mp3: { sign: 'note', paint: paints.sound, word: 'MP3' },
  mp4: { sign: 'play', paint: paints.video, word: 'MP4' },
  mpeg: { sign: 'play', paint: paints.video, word: 'MPEG' },
  pdf: { sign: 'signature', paint: paints.signed, word: 'PDF' },
  'pdf-simple': { sign: 'signature', paint: paints.signed },
  png: { sign: 'picture', paint: paints.picture, word: 'PNG' },
  ppt: { sign: 'pie', paint: paints.slides, word: 'PPT' },
  pptx: { sign: 'pie', paint: paints.slides, word: 'PPTX' },
  psd: { sign: 'layers', paint: paints.document, word: 'PSD' },
  rar: { sign: 'archive', paint: paints.archive, word: 'RAR' },
  rss: { sign: 'feed', paint: paints.slides, word: 'RSS' },
  sql: { sign: 'database', paint: paints.data, word: 'SQL' },
  svg: { sign: 'curve', paint: paints.drawing, word: 'SVG' },
  tiff: { sign: 'picture', paint: paints.picture, word: 'TIFF' },
  txt: { sign: 'lines', paint: paints.text, word: 'TXT' },
  wav: { sign: 'wave', paint: paints.sound, word: 'WAV' },
  webp: { sign: 'picture', paint: paints.picture, word: 'WEBP' },
  xls: { sign: 'table', paint: paints.table, word: 'XLS' },
  xlsx: { sign: 'table', paint: paints.table, word: 'XLSX' },
  xml: { sign: 'slashes', paint: paints.data, word: 'XML' },
  zip: { sign: 'archive', paint: paints.archive, word: 'ZIP' },
}

const lightFileColors: FileIconColors = {
  sheet: '#ffffff',
  edge: '#c8c8cd',
  ink: '#6b6b70',
  graySheet: '#efeff1',
  grayPaint: '#6b6b70',
  grayInk: '#ffffff',
}

export function listFileIconKinds(): readonly string[] {
  return Object.keys(fileKinds)
}

export function readFileArtwork(
  kind: string,
  tone: FileIconTone,
  colors: FileIconColors = lightFileColors,
): string | null {
  const fileKind = fileKinds[kind]
  const isMissing = fileKind == null

  if (isMissing) {
    return null
  }

  const toneColors = pickToneColors(tone, fileKind.paint, colors)
  const parts = drawFile(fileKind, toneColors)

  return `<svg viewBox="-0.5 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`
}

function pickToneColors(
  tone: FileIconTone,
  paint: string,
  colors: FileIconColors,
): ToneColors {
  switch (tone) {
    case 'default':
      return {
        sheet: colors.sheet,
        edge: colors.edge,
        fold: colors.graySheet,
        foldEdge: colors.edge,
        paint,
        signOnSheet: colors.ink,
        signOnPaint: '#ffffff',
      }

    case 'gray':
      return {
        sheet: colors.graySheet,
        edge: colors.graySheet,
        fold: colors.edge,
        foldEdge: 'none',
        paint: colors.grayPaint,
        signOnSheet: colors.ink,
        signOnPaint: colors.grayInk,
      }

    case 'solid':
      return {
        sheet: paint,
        edge: paint,
        fold: 'rgba(255, 255, 255, 0.35)',
        foldEdge: 'none',
        paint,
        signOnSheet: '#ffffff',
        signOnPaint: '#ffffff',
      }
  }
}

// The sheet is 31 wide and 38 high. Its lower part is dipped in the paint.
const SHEET =
  'M10.75 1.75h12.6a4 4 0 0 1 2.83 1.17l6.9 6.9a4 4 0 0 1 1.17 2.83v19.6a6 6 0 0 1-6 6h-17.5a6 6 0 0 1-6-6V7.75a6 6 0 0 1 6-6z'
const FOLD = 'M24.75 1.75v6.5a3 3 0 0 0 3 3h6.5z'
const LOW_PAINT =
  'M4 22h31v10.25a6.75 6.75 0 0 1-6.75 6.75h-17.5A6.75 6.75 0 0 1 4 32.25z'
const HIGH_PAINT =
  'M4 14.5h31v17.75a6.75 6.75 0 0 1-6.75 6.75h-17.5A6.75 6.75 0 0 1 4 32.25z'

function drawFile(fileKind: FileKind, toneColors: ToneColors): string[] {
  const { sheet, edge, fold, foldEdge, paint, signOnSheet, signOnPaint } =
    toneColors
  const { sign, word } = fileKind

  const paper = [
    `<path d="${SHEET}" fill="${sheet}" stroke="${edge}" stroke-width="1.5"/>`,
    `<path d="${FOLD}" fill="${fold}" stroke="${foldEdge}" stroke-width="1.5" stroke-linejoin="round"/>`,
  ]

  if (sign == null) {
    return paper
  }

  if (word == null) {
    return [
      ...paper,
      drawPaint(HIGH_PAINT, paint),
      drawSign(sign, { left: 11.5, top: 18.75, side: 16, color: signOnPaint }),
    ]
  }

  return [
    ...paper,
    drawPaint(LOW_PAINT, paint),
    drawSign(sign, { left: 9, top: 6.5, side: 12, color: signOnSheet }),
    drawWord(word, {
      centerX: 19.5,
      centerY: 30.5,
      maxWidth: 25,
      color: signOnPaint,
    }),
  ]
}

function drawPaint(shape: string, paint: string): string {
  return `<path d="${shape}" fill="${paint}"/>`
}

interface SignPlace {
  left: number
  top: number
  side: number
  color: string
}

function drawSign(sign: FileSign, place: SignPlace): string {
  const signGrid = 12
  const lineThickness = 1.5
  const scale = place.side / signGrid
  const thickness = lineThickness / scale

  return `<path transform="translate(${place.left} ${place.top}) scale(${scale})" d="${fileSigns[sign]}" stroke="${place.color}" stroke-width="${thickness}" stroke-linecap="round" stroke-linejoin="round"/>`
}
