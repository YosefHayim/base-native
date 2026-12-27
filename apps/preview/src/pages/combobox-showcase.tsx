import { Button } from 'base-native/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'base-native/combobox'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/combobox.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ComboboxShowcase() {
  const [reviewer, setReviewer] = useState<string | null>(copy.showcaseReviewer)
  const [isAsked, setIsAsked] = useState(false)

  function handleReviewerChange(picked: string | null) {
    setReviewer(picked)
    setIsAsked(false)
  }

  function handleAskPress() {
    setIsAsked(true)
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseChange}</Text>
      </View>

      <Combobox
        entrance="none"
        value={reviewer}
        onValueChange={handleReviewerChange}
      >
        <ComboboxInput placeholder={copy.showcaseHint} />

        <ComboboxContent>
          <ComboboxEmpty>{copy.showcaseEmpty}</ComboboxEmpty>
          <ComboboxList>
            {copy.showcasePeople.map(function showPerson(person) {
              return (
                <ComboboxItem key={person} value={person}>
                  {person}
                </ComboboxItem>
              )
            })}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <Button
        entrance="none"
        disabled={reviewer == null || isAsked}
        label={readAskLabel(isAsked, reviewer)}
        onPress={handleAskPress}
      />
    </ShowcaseSheet>
  )
}

function readAskLabel(isAsked: boolean, reviewer: string | null) {
  if (isAsked) {
    return `${copy.showcaseAsked} ${reviewer}`
  }

  return copy.showcaseAsk
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
