import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import type { PageSquare } from 'touchmade/parts/theme-scene'
import { pixelsScene } from 'touchmade/pixels-scene'
import { type ThemeMode, ThemeToggle } from 'touchmade/theme-toggle'

import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  paintSmallPage,
} from '@/stories/steps/painted-page'

const meta = {
  title: 'Theme scene in pixels',
  component: PixelToggle,
} satisfies Meta<typeof PixelToggle>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const WHITE = '255,255,255'
const RED = '255,0,0'
const BLUE = '0,0,255'
const GREEN = '0,128,0'

// Left half red, right half blue.
const TWO_COLORS = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path fill="red" d="M0 0h20v40h-20z"/><path fill="blue" d="M20 0h20v40h-20z"/></svg>')}`

const FIELD_LOOK =
  'position: absolute; left: 10px; top: 10px; width: 150px; height: 30px; margin: 0; padding: 0; border: 0; font: 16px monospace; appearance: none'

function PixelToggle() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  return (
    <View>
      <Text>{colorMode}</Text>
      <ThemeToggle
        colorMode={colorMode}
        label="Pixels"
        spread={pixelsScene}
        onColorModeChange={setColorMode}
      />
    </View>
  )
}

async function hidePasswords() {
  const words = await paintSmallPage(
    `<input style="${FIELD_LOOK}" value="secret">`,
  )
  const dots = await paintSmallPage(
    `<input style="${FIELD_LOOK}" value="••••••">`,
  )
  const password = await paintSmallPage(
    `<input type="password" style="${FIELD_LOOK}" value="secret">`,
  )
  const dottedField = await paintSmallPage(
    `<input style="${FIELD_LOOK}; -webkit-text-security: disc" value="secret">`,
  )
  const dottedWords = await paintSmallPage(
    `<div style="${FIELD_LOOK}; -webkit-text-security: disc">secret</div>`,
  )
  const plainDots = await paintSmallPage(
    `<div style="${FIELD_LOOK}">••••••</div>`,
  )

  await expect(words.allColors == dots.allColors).toBe(false)
  await expect(password.allColors == dots.allColors).toBe(true)
  await expect(dottedField.allColors == dots.allColors).toBe(true)
  await expect(dottedWords.allColors == plainDots.allColors).toBe(true)
}

async function hideAnswersOfOtherFields() {
  const kindsWithoutWords = [
    'checkbox',
    'radio',
    'range',
    'hidden',
    'color',
    'file',
  ]
  const emptyPage = await paintSmallPage('')
  const kindsWithWords: string[] = []

  for (const kind of kindsWithoutWords) {
    const field = await paintSmallPage(
      `<input type="${kind}" value="${WORD_OF_KIND[kind] ?? 'on'}" style="${FIELD_LOOK}; background: none">`,
    )

    if (field.allColors != emptyPage.allColors) {
      kindsWithWords.push(kind)
    }
  }

  await expect(kindsWithWords).toEqual([])
}

const WORD_OF_KIND: Record<string, string> = { range: '50', color: '#ff0000' }

const BEHIND_CARD =
  'backface-visibility: hidden; transform: perspective(500px) rotateY(180deg)'

const UNSEEN_WORDS = {
  'see-through': '<div style="opacity: 0">secret</div>',
  'inside something see-through': '<div style="opacity: 0"><p>secret</p></div>',
  hidden: '<div style="visibility: hidden">secret</div>',
  collapsed: '<div style="visibility: collapse">secret</div>',
  'not there': '<div style="display: none">secret</div>',
  'in closed details':
    '<details><summary></summary>secret<p>secret</p></details>',
  'answers of a closed list':
    '<select style="border: 0; background: none; appearance: none"><option></option><option>secret</option></select>',
  'below the edge of their box':
    '<div style="overflow: hidden; height: 20px"><p style="margin-top: 40px">secret</p></div>',
  'in a box without height':
    '<div style="overflow: hidden; height: 0">secret</div>',
  'cut downwards only': '<div style="overflow-y: clip; height: 0">secret</div>',
  'only for screen readers':
    '<div style="position: absolute; clip: rect(0 0 0 0)">secret</div>',
  'cut away for screen readers':
    '<div style="clip-path: inset(50%)">secret</div>',
  'on the back of a card': `<div style="${BEHIND_CARD}">secret</div>`,
  'on a see-through picture': `<img alt="" src="${TWO_COLORS}" style="opacity: 0">`,
  'on a hidden picture': `<img alt="" src="${TWO_COLORS}" style="visibility: hidden">`,
}

async function hideUnseenWords() {
  const emptyPage = await paintSmallPage('')
  const seenWords: string[] = []

  for (const [place, html] of Object.entries(UNSEEN_WORDS)) {
    const page = await paintSmallPage(html)

    if (page.allColors != emptyPage.allColors) {
      seenWords.push(place)
    }
  }

  await expect(seenWords).toEqual([])
}

// Only the end of the words is seen in a field that is too narrow for them.
async function hideScrolledWords() {
  const narrowField = `${FIELD_LOOK}; width: 60px`

  function scrollToEnd(page: HTMLElement) {
    for (const field of page.querySelectorAll('input')) {
      field.scrollLeft = field.scrollWidth
    }
  }

  const atStart = await paintSmallPage(
    `<input style="${narrowField}; color: red" value="███████           ">`,
  )
  const scrolledToEnd = await paintSmallPage(
    `<input style="${narrowField}; color: red" value="███████           ">`,
    scrollToEnd,
  )

  await expect(atStart.readColor(50, 25)).toBe(RED)
  await expect(scrolledToEnd.readColor(50, 25)).toBe(WHITE)
}

async function blurWhatIsBlurred() {
  const clear = await paintSmallPage('<div>secret</div>')
  const blurred = await paintSmallPage(
    '<div style="filter: blur(8px)">secret</div>',
  )
  const blurredPicture = await paintSmallPage(
    `<div style="position: relative; width: 100px; height: 100px">
      <div style="position: absolute; inset: 0; filter: blur(12px); background-image: url('${TWO_COLORS}'); background-size: cover"></div>
      <img alt="" src="${TWO_COLORS}" style="position: absolute; width: 100%; height: 100%; opacity: 0">
    </div>`,
  )

  await expect(clear.allColors.includes('0,0,0,')).toBe(true)
  await expect(blurred.allColors.includes('0,0,0,')).toBe(false)
  await expect(blurredPicture.readColor(47, 50)).not.toBe(RED)
}

// A full block fills its whole letter, so its color can be read at any place.
async function paintWordsAndBoxes() {
  const page = await paintSmallPage(
    `<div style="position: absolute; left: 20px; top: 10px; width: 100px; height: 60px; background: blue; border: 5px solid green; box-sizing: border-box">
      <div style="position: absolute; left: 15px; top: 15px; font: 20px monospace; color: red">█</div>
    </div>`,
  )

  await expect(page.readColor(10, 30)).toBe(WHITE)
  await expect(page.readColor(22, 30)).toBe(GREEN)
  await expect(page.readColor(80, 50)).toBe(BLUE)
  await expect(page.readColor(46, 42)).toBe(RED)
}

// Such as a small preview of a whole page.
async function paintShrunkPart() {
  const page = await paintSmallPage(
    `<div style="position: absolute; left: 0; top: 0; width: 100px; height: 80px; transform: scale(0.5); transform-origin: 0 0">
      <div style="font: 40px monospace; color: red">█</div>
      <input value="█" style="${FIELD_LOOK}; left: 0; top: 40px; width: 100px; height: 40px; font: 40px monospace; color: blue">
    </div>`,
  )

  await expect(page.readColor(5, 10)).toBe(RED)
  await expect(page.readColor(18, 10)).toBe(WHITE)
  await expect(page.readColor(5, 30)).toBe(BLUE)
  await expect(page.readColor(18, 30)).toBe(WHITE)
}

async function paintFields() {
  const page = await paintSmallPage(
    `<input value="█" style="${FIELD_LOOK}; color: red">
     <textarea style="${FIELD_LOOK}; top: 50px; line-height: 20px; height: 45px; color: blue">█
█</textarea>`,
  )

  const rightToLeft = await paintSmallPage(
    `<div dir="rtl"><input value="█" style="${FIELD_LOOK}; color: red"></div>`,
  )

  await expect(rightToLeft.readColor(14, 25)).toBe(WHITE)
  await expect(rightToLeft.readColor(156, 25)).toBe(RED)
  await expect(page.readColor(14, 25)).toBe(RED)
  await expect(page.readColor(60, 25)).toBe(WHITE)
  await expect(page.readColor(14, 60)).toBe(BLUE)
  await expect(page.readColor(14, 80)).toBe(BLUE)
}

async function paintPicturesAndSigns() {
  const page = await paintSmallPage(
    `<img alt="" src="${TWO_COLORS}" style="position: absolute; left: 0; top: 0; width: 40px; height: 40px">
     <svg width="40" height="40" viewBox="0 0 20 20" style="position: absolute; left: 100px; top: 40px"><path d="M0 0h10v20h-10z" fill="green"/></svg>`,
  )

  await expect(page.readColor(5, 20)).toBe(RED)
  await expect(page.readColor(35, 20)).toBe(BLUE)
  await expect(page.readColor(110, 60)).toBe(GREEN)
  await expect(page.readColor(130, 60)).toBe(WHITE)
}

async function cutAtTheEdge() {
  const page = await paintSmallPage(
    `<div style="overflow: hidden; border-radius: 20px; width: 40px; height: 40px">
      <div style="width: 100px; height: 40px; background: red"></div>
    </div>`,
  )

  await expect(page.readColor(20, 20)).toBe(RED)
  await expect(page.readColor(60, 20)).toBe(WHITE)
  await expect(page.readColor(1, 1)).toBe(WHITE)
}

// The painter works through the scene here, as it does on a real page.
async function showSquaresOfPage() {
  const page = document.createElement('div')

  page.style.cssText = 'position: fixed; inset: 0; background: red'
  document.body.append(page)

  const painter = pixelsScene.pagePainter
  const pixels = painter?.readPage({
    parts: [page],
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    background: 'white',
    sharpness: 1,
  })
  const canvas = document.createElement('canvas')

  page.remove()
  canvas.width = PAGE_WIDTH
  canvas.height = PAGE_HEIGHT

  if (painter == null || pixels instanceof Map == false) {
    throw new Error('The pixel scene could not read the page')
  }

  const [smallestSize] = [...pixels.keys()]
  const square: PageSquare = {
    page: 'old',
    pixelSize: smallestSize,
    left: 24,
    top: 24,
    size: 24,
    grown: 0.5,
    lift: 0,
  }

  painter.drawPicture(
    canvas,
    { pieces: [], art: [], squares: [square] },
    { old: pixels, new: null },
  )

  const brush = canvas.getContext('2d')
  const middle = brush?.getImageData(36, 36, 1, 1).data
  const gap = brush?.getImageData(26, 26, 1, 1).data

  await expect([...(middle ?? [])]).toEqual([255, 0, 0, 255])
  await expect([...(gap ?? [])]).toEqual([0, 0, 0, 0])
}

async function takeCanvasAway({ canvas }: PlayStep) {
  canvas.getByRole('button', { name: 'Pixels' }).click()

  await waitFor(function showsSquares() {
    const squares = document.querySelector('#theme-scene canvas')

    expect(squares).toHaveStyle({ display: 'block' })
  })

  await waitFor(
    function isOver() {
      expect(document.querySelector('#theme-scene')).toBeNull()
    },
    { timeout: 5000 },
  )
  await expect(canvas.getByText('dark')).toBeVisible()
  await expect(document.querySelector('canvas')).toBeNull()
}

export const PasswordsStayHidden: Story = { play: hidePasswords }

export const OtherFieldsKeepTheirAnswers: Story = {
  play: hideAnswersOfOtherFields,
}

export const UnseenWordsStayUnseen: Story = { play: hideUnseenWords }

export const ScrolledWordsStayInTheirPlace: Story = { play: hideScrolledWords }

export const BlurredPartsStayBlurred: Story = { play: blurWhatIsBlurred }

export const WordsAndBoxesKeepTheirColors: Story = { play: paintWordsAndBoxes }

export const ShrunkPartsHaveSmallWords: Story = { play: paintShrunkPart }

export const FieldsShowTheirWords: Story = { play: paintFields }

export const PicturesAndSignsAreThere: Story = { play: paintPicturesAndSigns }

export const PartsAreCutAtTheirBox: Story = { play: cutAtTheEdge }

export const SquaresShowThePage: Story = { play: showSquaresOfPage }

export const CanvasIsGoneAfterTheScene: Story = { play: takeCanvasAway }
