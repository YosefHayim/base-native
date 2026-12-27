import { Button } from 'base-native/button'
import { CheckMark } from 'base-native/check-mark'
import { design } from 'base-native/design'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'base-native/sheet'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sheet.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const CAFE_STOPS = [0.4, 0.9]

interface CafeRowProps {
  name: string
  detail: string
  isChosen: boolean
  onPress: () => void
}

export function SheetShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const [chosenCafe, setChosenCafe] = useState('Café Saudade')
  const [bookedCafe, setBookedCafe] = useState('')

  function openSheet() {
    setIsOpen(true)
  }

  function bookTable() {
    setBookedCafe(chosenCafe)
    setIsOpen(false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.muted}>{copy.showcase.day}</Text>
        <Text style={looks.title}>{copy.showcase.plan}</Text>
        <LunchPlan bookedCafe={bookedCafe} />
      </View>

      <Button
        entrance="none"
        label={pickTriggerLabel(bookedCafe)}
        onPress={openSheet}
      />

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent closeLabel={copy.close} stops={CAFE_STOPS}>
          <SheetHeader>
            <SheetTitle>{copy.showcase.sheetTitle}</SheetTitle>
          </SheetHeader>

          <SheetBody>
            {copy.showcase.places.map(function showCafe(cafe) {
              function chooseCafe() {
                setChosenCafe(cafe.name)
              }

              return (
                <CafeRow
                  detail={cafe.detail}
                  isChosen={cafe.name == chosenCafe}
                  key={cafe.name}
                  name={cafe.name}
                  onPress={chooseCafe}
                />
              )
            })}
          </SheetBody>

          <SheetFooter>
            <Button
              entrance="none"
              label={copy.showcase.book}
              size="lg"
              onPress={bookTable}
            />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </ShowcaseSheet>
  )
}

function LunchPlan({ bookedCafe }: { bookedCafe: string }) {
  if (bookedCafe == '') {
    return <Text style={looks.line}>{copy.showcase.noPlace}</Text>
  }

  return (
    <>
      <Text style={looks.booked}>{bookedCafe}</Text>
      <Text style={looks.muted}>{copy.showcase.booked}</Text>
    </>
  )
}

function CafeRow({ name, detail, isChosen, onPress }: CafeRowProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      style={looks.cafe}
      onPress={onPress}
    >
      <View style={looks.cafeWords}>
        <Text style={looks.cafeName}>{name}</Text>
        <Text style={looks.muted}>{detail}</Text>
      </View>
      <ChosenMark isChosen={isChosen} />
    </Pressable>
  )
}

function ChosenMark({ isChosen }: { isChosen: boolean }) {
  if (isChosen == false) {
    return null
  }

  return <CheckMark color={design.foreground} />
}

function pickTriggerLabel(bookedCafe: string): string {
  if (bookedCafe == '') {
    return copy.showcase.trigger
  }

  return copy.showcase.changeTrigger
}

const looks = StyleSheet.create({
  words: {
    gap: 4,
    minHeight: 104,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    marginTop: 8,
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  booked: {
    marginTop: 8,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  muted: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  cafe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  cafeWords: {
    flex: 1,
    gap: 2,
  },
  cafeName: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
