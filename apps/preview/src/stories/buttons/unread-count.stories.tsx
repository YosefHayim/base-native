import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { CountButton } from 'touchmade/count-button'
import { DirectionProvider } from 'touchmade/direction'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'

type Direction = 'ltr' | 'rtl'

interface NarrowScreenProps {
  direction: Direction
}

const tabs: readonly TabBarTab[] = [
  { name: 'home', label: 'Home', icon: 'home', count: 128, hasDot: false },
  { name: 'search', label: 'Find', icon: 'search', count: null, hasDot: false },
  { name: 'saved', label: 'Saved', icon: 'heart', count: null, hasDot: false },
  { name: 'orders', label: 'Orders', icon: 'bag', count: null, hasDot: false },
  { name: 'inbox', label: 'Inbox', icon: 'mail', count: 128, hasDot: false },
]

function NarrowScreen({ direction }: NarrowScreenProps) {
  return (
    <DirectionProvider direction={direction} entrance="none">
      <View style={styles.screen}>
        <View style={styles.header}>
          <CountButton
            count={128}
            entrance="none"
            label="+"
            size="icon"
            variant="ghost"
          />
          <CountButton
            count={128}
            entrance="none"
            label="+"
            size="icon"
            variant="outline"
          />
        </View>
        <TabBar entrance="none" tabs={tabs} />
      </View>
    </DirectionProvider>
  )
}

const meta = {
  title: 'Unread count',
  component: NarrowScreen,
  args: { direction: 'ltr' },
  globals: { viewport: { value: 'mobile1' } },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof NarrowScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function keepEveryCountOnScreen({ canvas }: PlayStep) {
  await expect(window.innerWidth).toBe(320)

  const counts = canvas.getAllByText('99+')

  await expect(counts).toHaveLength(4)

  for (const count of counts) {
    const place = count.parentElement?.getBoundingClientRect()

    await expect(place?.left).toBeGreaterThanOrEqual(0)
    await expect(place?.right).toBeLessThanOrEqual(320)
  }
}

export const LongCountsStayOnANarrowScreen: Story = {
  play: keepEveryCountOnScreen,
}

export const LongCountsStayOnScreenRightToLeft: Story = {
  args: { direction: 'rtl' },
  play: keepEveryCountOnScreen,
}

const styles = StyleSheet.create({
  screen: {
    // Every story has room around it, and this one needs the real edges.
    marginHorizontal: -24,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 16,
  },
})
