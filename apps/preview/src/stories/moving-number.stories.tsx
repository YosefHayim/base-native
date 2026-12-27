import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import { MovingNumber, type NumberEffect } from 'base-native/moving-number'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

interface ChangingNumberProps {
  effect: NumberEffect
  texts: string[]
  // As wide as the page, with room next to the number.
  isWide?: boolean
}

// One press shows the next text, as an app does when its number changes.
function ChangingNumber({
  effect,
  texts,
  isWide = false,
}: ChangingNumberProps) {
  const [position, setPosition] = useState(0)

  function showNext() {
    setPosition(position + 1)
  }

  return (
    <View style={[looks.sample, isWide && looks.wide]}>
      <MovingNumber effect={effect} style={looks.number}>
        {texts[position] ?? ''}
      </MovingNumber>
      <Button entrance="none" label="Next" onPress={showNext} />
    </View>
  )
}

const looks = StyleSheet.create({
  sample: {
    alignItems: 'center',
    gap: 16,
  },
  wide: {
    alignItems: 'stretch',
    width: 320,
  },
  number: {
    color: design.foreground,
    fontSize: 32,
    fontVariant: ['tabular-nums'],
  },
})

const meta = {
  title: 'Moving number',
  component: ChangingNumber,
} satisfies Meta<typeof ChangingNumber>

export default meta

type Story = StoryObj<typeof meta>

const SEE_THROUGH = 'rgba(0, 0, 0, 0)'

// The pieces that move are the text's neighbor, and no screen reader reads them.
function readPieces(text: HTMLElement): HTMLElement {
  const pieces = text.nextElementSibling

  if (pieces instanceof HTMLElement == false) {
    throw new Error('The moving pieces are missing')
  }

  return pieces
}

function writeShown(pieces: HTMLElement): string {
  return (pieces.textContent ?? '').replaceAll('\u00a0', ' ')
}

function waitForNextFrame() {
  return new Promise(function waitForFrame(resolve) {
    requestAnimationFrame(resolve)
  })
}

export const RestsAsPlainText: Story = {
  args: { effect: 'slide', texts: ['€1,240.50', '€986.25'] },
  async play({ canvas, userEvent }) {
    await expect(canvas.getByText('€1,240.50')).not.toHaveStyle({
      color: SEE_THROUGH,
    })

    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))

    const price = canvas.getByText('€986.25')
    const pieces = readPieces(price)

    await expect(price).toHaveStyle({ color: SEE_THROUGH })
    await expect(pieces).toHaveAttribute('aria-hidden', 'true')

    await waitFor(
      async function restsAgain() {
        await expect(price).not.toHaveStyle({ color: SEE_THROUGH })
        await expect(pieces).toHaveStyle({ opacity: '0' })
      },
      { timeout: 3000 },
    )

    await expect(writeShown(pieces)).toBe('€986.25')
  },
}

// Four changes within a moment, as from a finger that drags.
export const ShowsTheNewestNumberUnderAFastFinger: Story = {
  args: { effect: 'flip', texts: ['7 h 45', '8 h', '8 h 15', '8 h 30'] },
  async play({ canvas }) {
    const next = canvas.getByRole('button', { name: 'Next' })

    next.click()
    await waitForNextFrame()
    next.click()
    await waitForNextFrame()

    await expect(writeShown(readPieces(canvas.getByText('8 h 15')))).toBe(
      '8 h 15',
    )

    next.click()
    await waitForNextFrame()

    await expect(writeShown(readPieces(canvas.getByText('8 h 30')))).toBe(
      '8 h 30',
    )
  },
}

export const DigitsStandLeftToRightBesideHebrew: Story = {
  args: { effect: 'slide', texts: ['12 שעות', '34 שעות'] },
  async play({ canvas }) {
    const pieces = readPieces(canvas.getByText('12 שעות'))
    const [firstDigit, secondDigit, word] = ['1', '2', 'שעות'].map(
      function readLeft(characters) {
        const piece = Array.from(pieces.querySelectorAll('*')).find(
          function isPiece(element) {
            return element.textContent == characters
          },
        )

        return piece?.getBoundingClientRect().left ?? 0
      },
    )

    await expect(firstDigit).toBeLessThan(secondDigit ?? 0)
    await expect(word).toBeLessThan(firstDigit ?? 0)
  },
}

function WideNumberFromTheRight({ effect, texts }: ChangingNumberProps) {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ChangingNumber isWide effect={effect} texts={texts} />
    </DirectionProvider>
  )
}

export const MovesWhereTheTextStandsFromTheRight: Story = {
  args: { effect: 'slide', texts: ['$1,240', '$1,325'] },
  render: WideNumberFromTheRight,
  async play({ canvas }) {
    canvas.getByRole('button', { name: 'Next' }).click()
    await waitForNextFrame()

    const amount = canvas.getByText('$1,325')
    const [movingRow] = readPieces(amount).children
    const words = document.createRange()

    words.selectNodeContents(amount)

    const wordsEnd = words.getBoundingClientRect().right
    const movingEnd = movingRow?.getBoundingClientRect().right ?? 0

    await expect(wordsEnd).toBe(amount.getBoundingClientRect().right)
    await expect(Math.abs(movingEnd - wordsEnd)).toBeLessThanOrEqual(1)
  },
}

export const CountRestsOnTheLastNumber: Story = {
  args: { effect: 'count', texts: ['100', '900'] },
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))

    await waitFor(async function isPlainTextAgain() {
      const [amount, ...copies] = canvas.getAllByText('900')

      await expect(copies).toEqual([])
      await expect(amount).not.toHaveStyle({ color: SEE_THROUGH })
    })
  },
}
