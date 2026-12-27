import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from 'base-native/input-group'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/input-group.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const TAKEN_NAME = 'maple'

export function InputGroupShowcase() {
  const [shopName, setShopName] = useState(copy.showcaseStart)
  const [isClaimed, setIsClaimed] = useState(false)
  const isTaken = shopName == TAKEN_NAME

  function handleClaim() {
    setIsClaimed(true)
  }

  function handleChange() {
    setIsClaimed(false)
  }

  if (isClaimed) {
    return (
      <ShowcaseSheet view="claimed">
        <Text style={looks.title}>{copy.showcaseClaimed}</Text>
        <Text style={looks.line}>
          {copy.showcasePrefix}
          {shopName}
        </Text>
        <Button
          entrance="none"
          label={copy.showcaseChange}
          variant="outline"
          onPress={handleChange}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="form">
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <InputGroup entrance="none" invalid={isTaken}>
        <InputGroupAddon>
          <InputGroupText>{copy.showcasePrefix}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          placeholder={copy.showcasePlaceholder}
          value={shopName}
          onChangeText={setShopName}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            disabled={isTaken || shopName == ''}
            variant="primary"
            onPress={handleClaim}
          >
            {copy.showcaseClaim}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      {isTaken && (
        <Text style={[looks.error, looks.note]}>{copy.showcaseTaken}</Text>
      )}

      {isTaken == false && (
        <Text style={[looks.line, looks.note]}>{copy.showcaseFree}</Text>
      )}
    </ShowcaseSheet>
  )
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
  },
  note: {
    marginTop: -16,
  },
  error: {
    color: design.destructive,
    fontSize: 13,
  },
})
