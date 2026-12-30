import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, fn } from 'storybook/test'
import { DesignProvider } from 'touchmade/design-provider'
import { Slider } from 'touchmade/slider'

import { wait, waitForFirstLayout } from '@/stories/steps/wait'

interface PulledSliderProps {
  vibrate: () => void
}

function PulledSlider({ vibrate }: PulledSliderProps) {
  const [thumbs, setThumbs] = useState<readonly number[]>([60])

  return (
    <DesignProvider vibrate={vibrate}>
      <View style={styles.sample}>
        <Text>{`Value ${thumbs[0]}`}</Text>
        <Slider label="Volume" onValueChange={setThumbs} value={thumbs} />
      </View>
    </DesignProvider>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 240,
    margin: 40,
    gap: 12,
  },
})

const meta = {
  title: 'Slider/Pulled past its end',
  component: PulledSlider,
  args: { vibrate: fn() },
} satisfies Meta<typeof PulledSlider>

export default meta

type Story = StoryObj<typeof meta>

export const ValueStopsAndOneTickIsFelt: Story = {
  async play({ canvas, args }) {
    await waitForFirstLayout()

    const thumb = canvas.getByRole('slider')
    const slider = thumb.parentElement

    if (slider == null) {
      throw new Error('The slider is missing.')
    }

    const frame = slider.getBoundingClientRect()
    const clientY = frame.top + frame.height / 2
    const start = { buttons: 1, clientX: frame.left + 100, clientY }

    fireEvent.mouseDown(slider, start)

    for (const past of [20, 60, 120]) {
      await wait(40)
      fireEvent.mouseMove(slider, {
        buttons: 1,
        clientX: frame.right + past,
        clientY,
      })
    }

    await wait(100)

    await expect(thumb).toHaveAttribute('aria-valuenow', '100')
    await expect(args.vibrate).toHaveBeenCalledTimes(1)
  },
}
