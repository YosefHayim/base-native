import type { Meta, StoryObj } from '@storybook/react-native'
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { EntranceGroup } from 'touchmade/entrance-group'
import { GlassDrop } from 'touchmade/glass-drop'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'

import { wait } from '@/stories/steps/wait'

const HOME: TabBarTab = {
  name: 'home',
  label: 'Home',
  icon: 'home',
  count: null,
  hasDot: false,
}
const TABS = [HOME, { ...HOME, name: 'search', label: 'Search' }]
const FAR_TEXT = 'Far below'

function BarAndFarText() {
  return (
    <View>
      <TabBar tabs={TABS} drop={GlassDrop} />
      <View style={styles.farBelow} />
      <EntranceGroup>
        <Text>{FAR_TEXT}</Text>
      </EntranceGroup>
    </View>
  )
}

const meta = {
  title: 'Glass drop with reduced motion',
  component: BarAndFarText,
  // The controls ask the phone only once, so these stories have their own file.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof BarAndFarText>

export default meta

type Story = StoryObj<typeof meta>

export const UsualMarkAndEverythingThere: Story = {
  async play({ canvas }) {
    // Without the drop there is no second copy of the words.
    // Long enough for the bar to be measured, which is when a drop is drawn.
    await wait(300)

    await waitFor(async function dropIsGone() {
      await expect(canvas.getAllByText('Home')).toHaveLength(1)
    })

    // What is far below is there too, without being scrolled to.
    const farText = canvas.getByText(FAR_TEXT)

    await expect(farText.parentElement).not.toHaveStyle({ opacity: '0' })
  },
}

const styles = StyleSheet.create({
  farBelow: { height: 2000 },
})
