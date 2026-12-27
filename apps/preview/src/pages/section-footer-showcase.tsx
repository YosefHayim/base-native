import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { SectionFooter } from 'base-native/section-footer'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/section-footer.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function SectionFooterShowcase() {
  const [savedName, setSavedName] = useState(copy.showcaseName)
  const [typedName, setTypedName] = useState(copy.showcaseName)
  const isUnchanged = typedName == savedName
  const status = pickStatus(isUnchanged)

  function saveName() {
    setSavedName(typedName)
  }

  function cancelChange() {
    setTypedName(savedName)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <TextField
        entrance="none"
        label={copy.showcaseLabel}
        onChangeText={setTypedName}
        placeholder={copy.showcaseName}
        value={typedName}
      />

      <SectionFooter.Root entrance="none">
        <Text style={looks.status}>{status}</Text>

        <SectionFooter.Actions>
          <Button
            disabled={isUnchanged}
            label={copy.showcaseCancel}
            onPress={cancelChange}
            size="sm"
            variant="outline"
          />
          <Button
            disabled={isUnchanged}
            label={copy.showcaseSave}
            onPress={saveName}
            size="sm"
          />
        </SectionFooter.Actions>
      </SectionFooter.Root>
    </ShowcaseSheet>
  )
}

function pickStatus(isUnchanged: boolean) {
  if (isUnchanged) {
    return copy.showcaseSaved
  }

  return copy.showcaseEdited
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  status: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
