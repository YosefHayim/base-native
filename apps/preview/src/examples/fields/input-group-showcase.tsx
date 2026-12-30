import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from 'touchmade/input-group'

import copy from '@/copy/input-group.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <ShowcaseTitle>{copy.showcaseClaimed}</ShowcaseTitle>
        <Text style={styles.line}>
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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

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
        <Text style={[styles.error, styles.note]}>{copy.showcaseTaken}</Text>
      )}

      {isTaken == false && (
        <Text style={[styles.line, styles.note]}>{copy.showcaseFree}</Text>
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  note: {
    marginTop: -16,
  },
  error: {
    color: design.destructiveInk,
    fontSize: 13,
  },
})
