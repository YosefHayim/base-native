import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'touchmade/combobox'
import { design } from 'touchmade/design'

import copy from '@/copy/combobox.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseChange}</Text>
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

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
