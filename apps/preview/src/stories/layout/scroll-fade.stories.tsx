import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { ScrollFade } from 'touchmade/scroll-fade'

import copy from '@/copy/scroll-fade.json'
import { ScrollFadeShowcase } from '@/examples/layout/scroll-fade-showcase'

const meta = {
  title: 'Scroll fade',
  component: ScrollFadeShowcase,
} satisfies Meta<typeof ScrollFadeShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readMask(scroller: HTMLElement) {
  return scroller.parentElement?.style.maskImage ?? ''
}

// A browser writes black as rgb() and clear as rgba(0, 0, 0, 0).
function isFirstEdgeClear(mask: string) {
  return mask.includes('rgba(0, 0, 0, 0) 0px')
}

function isLastEdgeClear(mask: string) {
  return mask.includes('rgba(0, 0, 0, 0) calc(100% - 0px)')
}

async function fadesOnlyWhereThereIsMore({ canvas, userEvent }: PlayStep) {
  const breads = canvas.getByRole('group', { name: copy.breadsLabel })

  await waitFor(async function onlyTheEndFades() {
    await expect(isLastEdgeClear(readMask(breads))).toBe(true)
    await expect(isFirstEdgeClear(readMask(breads))).toBe(false)
  })

  breads.scrollTop = 100

  await waitFor(async function bothEndsFade() {
    await expect(isFirstEdgeClear(readMask(breads))).toBe(true)
    await expect(isLastEdgeClear(readMask(breads))).toBe(true)
  })

  breads.scrollTop = breads.scrollHeight

  await waitFor(async function onlyTheTopFades() {
    await expect(isFirstEdgeClear(readMask(breads))).toBe(true)
    await expect(isLastEdgeClear(readMask(breads))).toBe(false)
  })

  // Two kinds of rye fit, so nothing fades.
  await userEvent.click(canvas.getByRole('radio', { name: 'Rye' }))

  await waitFor(async function nothingFades() {
    const ryeBreads = canvas.getByRole('group', { name: copy.breadsLabel })

    await expect(ryeBreads).toHaveTextContent('Rye and walnut')
    await expect(readMask(ryeBreads)).toBe('none')
  })
}

function showRowsBothWays() {
  return (
    <View style={styles.narrow}>
      <DirectionProvider direction="rtl">
        <ScrollFade
          entrance="none"
          label={copy.sidewaysLabel}
          orientation="horizontal"
        >
          <View style={styles.wide} />
        </ScrollFade>
      </DirectionProvider>
    </View>
  )
}

async function beginsAtTheRight({ canvas }: PlayStep) {
  const row = canvas.getByRole('group', { name: copy.sidewaysLabel })

  await waitFor(async function moreIsAtTheLeft() {
    await expect(isFirstEdgeClear(readMask(row))).toBe(true)
    await expect(isLastEdgeClear(readMask(row))).toBe(false)
  })

  row.scrollLeft = -400

  await waitFor(async function moreIsAtTheRight() {
    await expect(isFirstEdgeClear(readMask(row))).toBe(false)
    await expect(isLastEdgeClear(readMask(row))).toBe(true)
  })
}

const styles = StyleSheet.create({
  narrow: { width: 200 },
  wide: { width: 600, height: 40 },
})

export const OnlyWhereThereIsMore: Story = { play: fadesOnlyWhereThereIsMore }

export const RightToLeft: Story = {
  render: showRowsBothWays,
  play: beginsAtTheRight,
}
