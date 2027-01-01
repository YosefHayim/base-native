import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, within } from 'storybook/test'
import { ScreenFrame } from 'touchmade/parts/screen-frame'

const BAR_HEIGHT = 52
const FIRST_STEP = 'Your name'
const SECOND_STEP = 'Your address'
const ONE_SCREEN = 'Your cart'

const meta = {
  title: 'Bar of a screen',
  component: ThreeScreens,
} satisfies Meta<typeof ThreeScreens>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function goBack() {}

function ThreeScreens() {
  return (
    <View style={styles.row}>
      <View style={styles.screen} testID={FIRST_STEP}>
        <ScreenFrame pageId="name" title={FIRST_STEP} />
      </View>
      <View style={styles.screen} testID={SECOND_STEP}>
        <ScreenFrame onBack={goBack} pageId="address" title={SECOND_STEP} />
      </View>
      <View style={styles.screen} testID={ONE_SCREEN}>
        <ScreenFrame title={ONE_SCREEN} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    height: 400,
    flexDirection: 'row',
  },
  screen: {
    flex: 1,
  },
})

async function compareTitles({ canvas }: PlayStep) {
  function readTitleTop(name: string) {
    const screen = canvas.getByTestId(name)
    const title = within(screen).getByRole('heading', { name })

    return (
      title.getBoundingClientRect().top - screen.getBoundingClientRect().top
    )
  }

  // "Back" appears on the second step, and the title doesn't jump.
  await expect(readTitleTop(FIRST_STEP)).toBe(readTitleTop(SECOND_STEP))

  // A screen without steps has no empty bar.
  await expect(readTitleTop(ONE_SCREEN)).toBe(
    readTitleTop(FIRST_STEP) - BAR_HEIGHT,
  )
}

export const OnlyStepsKeepAnEmptyBar: Story = { play: compareTitles }
