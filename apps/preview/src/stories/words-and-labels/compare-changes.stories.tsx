import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, userEvent, within } from 'storybook/test'
import { CompareChanges } from 'touchmade/compare-changes'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/compare-changes.json'
import { CompareChangesExamples } from '@/examples/words-and-labels/compare-changes-examples'

const meta = {
  title: 'Compare changes',
  component: CompareChangesExamples,
} satisfies Meta<typeof CompareChangesExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const hebrewBefore =
  'בדירה יש שני חדרים ומרפסת.\nשכר הדירה הוא 4,800 ש"ח לחודש.\nאפשר לעזוב בהתראה של שלושה חודשים.'
const hebrewAfter =
  'בדירה יש שני חדרים ומרפסת.\nשכר הדירה הוא 5,100 ש"ח לחודש.\nאפשר לעזוב בהתראה של שלושה חודשים.\nחדר האופניים פתוח לכולם.'

export const Preview: Story = {}

export const HeardByAScreenReader: Story = {
  render: function showAgreement() {
    return (
      <CompareChanges
        after={copy.agreementAfter}
        before={copy.agreementBefore}
        entrance="none"
        label={copy.showcaseLabel}
        layout="column"
      />
    )
  },
  play: async function readChanges({ canvasElement }: PlayStep) {
    const comparison = within(
      within(canvasElement).getByRole('group', { name: copy.showcaseLabel }),
    )

    await expect(
      comparison.getByRole('listitem', {
        name: 'Removed: The rent is €980 a month.',
      }),
    ).toBeVisible()
    await expect(
      comparison.getByRole('listitem', {
        name: 'Added: The rent is €1,015 a month.',
      }),
    ).toBeVisible()
  },
}

export const FoldedLines: Story = {
  render: function showRecipe() {
    return (
      <CompareChanges
        after={copy.recipeAfter}
        before={copy.recipeBefore}
        entrance="none"
        label={copy.recipeLabel}
        layout="column"
        linesAround={0}
      />
    )
  },
  play: async function openFold({ canvasElement }: PlayStep) {
    const page = within(canvasElement)
    const fold = page.getByRole('button', { name: '5 lines without a change' })

    await expect(page.queryByText('Tomato soup for four')).toBeNull()
    await userEvent.click(fold)
    await expect(
      await page.findByRole('listitem', { name: 'Tomato soup for four' }),
    ).toBeVisible()
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View style={styles.phone}>
          <CompareChanges
            after={hebrewAfter}
            before={hebrewBefore}
            entrance="none"
            label="שינויים בחוזה"
          />
        </View>
      </DirectionProvider>
    )
  },
}

const styles = StyleSheet.create({
  phone: {
    width: 340,
  },
})
