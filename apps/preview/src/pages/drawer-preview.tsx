import { Button } from 'base-native/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from 'base-native/drawer'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/drawer.json'

const triggerBorderWidth = 1

export function DrawerPreview() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function handleDismissPress() {
    setIsOpen(false)
  }

  return (
    <Drawer onOpenChange={handleOpenChange} open={isOpen}>
      <DrawerTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{copy.actionsTitle}</DrawerTitle>
          <DrawerDescription>{copy.actionsDescription}</DrawerDescription>
        </DrawerHeader>

        <DrawerFooter>
          <View style={looks.actions}>
            <Button
              label={copy.cancel}
              onPress={handleDismissPress}
              variant="outline"
            />
            <Button label={copy.save} onPress={handleDismissPress} />
          </View>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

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
  actions: {
    flexDirection: 'row',
    gap: theme.actionGap,
    justifyContent: 'flex-end',
  },
})
