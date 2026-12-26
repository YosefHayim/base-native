import { Button } from 'base-native/button'
import { SectionFooter } from 'base-native/section-footer'
import { TextField } from 'base-native/text-field'
import { theme } from 'base-native/theme'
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
        onType={setTypedName}
        placeholder={copy.showcaseName}
        typedText={typedName}
      />

      <SectionFooter.Root entrance="none">
        <Text style={looks.status}>{status}</Text>

        <SectionFooter.Actions>
          <Button
            isDisabled={isUnchanged}
            label={copy.showcaseCancel}
            onPress={cancelChange}
            size="small"
            variant="outline"
          />
          <Button
            isDisabled={isUnchanged}
            label={copy.showcaseSave}
            onPress={saveName}
            size="small"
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
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  status: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
