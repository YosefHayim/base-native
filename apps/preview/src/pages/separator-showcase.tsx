import { Button, type ButtonVariant } from 'base-native/button'
import { design } from 'base-native/design'
import { Separator } from 'base-native/separator'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/separator.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SeparatorShowcase() {
  const [chosenLine, setChosenLine] = useState(copy.showcaseHoursLine)

  function showHours() {
    setChosenLine(copy.showcaseHoursLine)
  }

  function showTickets() {
    setChosenLine(copy.showcaseTicketsLine)
  }

  function showAccess() {
    setChosenLine(copy.showcaseAccessLine)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseAddress}</Text>
      </View>

      <Separator entrance="none" />

      <View style={looks.links}>
        <Button
          label={copy.showcaseHours}
          onPress={showHours}
          variant={pickVariant(chosenLine == copy.showcaseHoursLine)}
        />
        <Separator entrance="none" orientation="vertical" />
        <Button
          label={copy.showcaseTickets}
          onPress={showTickets}
          variant={pickVariant(chosenLine == copy.showcaseTicketsLine)}
        />
        <Separator entrance="none" orientation="vertical" />
        <Button
          label={copy.showcaseAccess}
          onPress={showAccess}
          variant={pickVariant(chosenLine == copy.showcaseAccessLine)}
        />
      </View>

      <Separator entrance="none" />

      <Text style={looks.answer}>{chosenLine}</Text>
    </ShowcaseSheet>
  )
}

function pickVariant(isChosen: boolean): ButtonVariant {
  if (isChosen) {
    return 'secondary'
  }

  return 'ghost'
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  answer: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 21,
  },
})
