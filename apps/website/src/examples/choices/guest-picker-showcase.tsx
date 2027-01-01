import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  GuestPicker,
  type Guests,
  hasMissingAge,
  useGuestSummary,
} from 'touchmade/guest-picker'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'

import copy from '@/copy/guest-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { family } from './guest-picker-example'

export function GuestPickerShowcase() {
  const [guests, setGuests] = useState<Guests>(family)
  const [searching, setSearching] = useState<ButtonStatus>('idle')
  const summary = useGuestSummary(guests)

  function handleGuestsChange(nextGuests: Guests) {
    setGuests(nextGuests)
    setSearching('idle')
  }

  function handleSearch() {
    setSearching('done')
  }

  return (
    <ShowcaseSheet>
      <View style={styles.titles}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
        <Text style={styles.line}>{summary}</Text>
      </View>

      <GuestPicker
        entrance="none"
        value={guests}
        onValueChange={handleGuestsChange}
      />

      <StatusButton
        disabled={hasMissingAge(guests)}
        disabledReason={copy.agesFirst}
        entrance="none"
        label={copy.search}
        status={searching}
        words={{ finished: copy.found }}
        onPress={handleSearch}
        onStatusChange={setSearching}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  titles: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
