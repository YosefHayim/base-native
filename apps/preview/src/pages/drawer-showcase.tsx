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
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const CUP_PRICE = 4.5

export function DrawerShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const [cups, setCups] = useState(1)

  function handleFewerPress() {
    setCups(cups - 1)
  }

  function handleMorePress() {
    setCups(cups + 1)
  }

  function handleDonePress() {
    setIsOpen(false)
  }

  const total = cups * CUP_PRICE
  const totalWords = `$${total.toFixed(2)}`
  const cupWords = `${cups} × ${copy.showcase.drink}`

  return (
    <ShowcaseSheet>
      <View style={looks.order}>
        <Text style={looks.line}>{cupWords}</Text>
        <Text style={looks.total}>{totalWords}</Text>
      </View>

      <Drawer entrance="none" open={isOpen} onOpenChange={setIsOpen}>
        <DrawerTrigger style={looks.trigger}>
          <Text style={looks.triggerWords}>{copy.showcase.trigger}</Text>
        </DrawerTrigger>

        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{copy.showcase.drink}</DrawerTitle>
            <DrawerDescription>{copy.showcase.price}</DrawerDescription>
          </DrawerHeader>

          <View style={looks.counter}>
            <Button
              entrance="none"
              isDisabled={cups == 1}
              label={copy.showcase.fewer}
              variant="outline"
              onPress={handleFewerPress}
            />
            <Text style={looks.total}>{cups}</Text>
            <Button
              entrance="none"
              label={copy.showcase.more}
              variant="outline"
              onPress={handleMorePress}
            />
          </View>

          <DrawerFooter>
            <Button
              entrance="none"
              label={copy.showcase.done}
              variant="primary"
              onPress={handleDonePress}
            />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  line: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: 15,
  },
  total: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  trigger: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  triggerWords: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
})
