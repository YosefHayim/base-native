import { BottomSheet } from 'base-native/bottom-sheet'
import { Button } from 'base-native/button'
import { CheckMark } from 'base-native/check-mark'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/bottom-sheet.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface CafeRowProps {
  name: string
  detail: string
  isChosen: boolean
  onPress: () => void
}

export function BottomSheetShowcase() {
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

      <BottomSheet
        closeLabel={copy.close}
        footer={
          <Button
            entrance="none"
            label={copy.showcase.book}
            size="large"
            onPress={bookTable}
          />
        }
        open={isOpen}
        title={copy.showcase.sheetTitle}
        onOpenChange={setIsOpen}
      >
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
      </BottomSheet>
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

  return <CheckMark color={theme.foreground} />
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
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    marginTop: 8,
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  booked: {
    marginTop: 8,
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  muted: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  cafe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  cafeWords: {
    flex: 1,
    gap: 2,
  },
  cafeName: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
