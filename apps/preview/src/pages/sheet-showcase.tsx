import { Button } from 'base-native/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from 'base-native/sheet'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sheet.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SheetShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const [owner, setOwner] = useState(copy.showcase.people[0])

  function showPerson(person: string) {
    function handlePersonPress() {
      setOwner(person)
      setIsOpen(false)
    }

    let variant: 'primary' | 'outline' = 'outline'

    if (person == owner) {
      variant = 'primary'
    }

    return (
      <Button
        entrance="none"
        key={person}
        label={person}
        variant={variant}
        onPress={handlePersonPress}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcase.task}</Text>
        <Text style={looks.line}>{copy.showcase.due}</Text>
        <Text style={looks.owner}>{owner}</Text>
      </View>

      <Sheet entrance="none" open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger style={looks.trigger}>
          <Text style={looks.triggerWords}>{copy.showcase.trigger}</Text>
        </SheetTrigger>

        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>{copy.showcase.heading}</SheetTitle>
            <SheetDescription>{copy.showcase.hint}</SheetDescription>
          </SheetHeader>

          <SheetFooter>{copy.showcase.people.map(showPerson)}</SheetFooter>
        </SheetContent>
      </Sheet>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  owner: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
    marginTop: 8,
  },
  trigger: {
    alignItems: 'center',
    justifyContent: 'center',
    height: theme.controlHeight,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  triggerWords: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
