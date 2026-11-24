import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from 'base-native/drawer'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/drawer.json'

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

function DrawerStory() {
  return (
    <Drawer>
      <DrawerTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{copy.drawerTitle}</DrawerTitle>
          <DrawerDescription>{copy.drawerDescription}</DrawerDescription>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  )
}

const meta = {
  title: 'Drawer',
  component: DrawerStory,
} satisfies Meta<typeof DrawerStory>

export default meta

type Story = StoryObj<typeof meta>

export const Bottom: Story = {}
