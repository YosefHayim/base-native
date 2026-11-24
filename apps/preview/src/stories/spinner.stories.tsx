import type { Meta, StoryObj } from '@storybook/react-native'
import { Spinner } from 'base-native/spinner'
import { StyleSheet } from 'react-native'

const LARGER_SPINNER_SIZE = 24

const looks = StyleSheet.create({
  larger: {
    width: LARGER_SPINNER_SIZE,
    height: LARGER_SPINNER_SIZE,
  },
})

const meta = {
  title: 'Spinner',
  component: Spinner,
} satisfies Meta<typeof Spinner>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Larger: Story = {
  args: {
    style: looks.larger,
  },
}
