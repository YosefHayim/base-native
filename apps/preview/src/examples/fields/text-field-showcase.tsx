import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/text-field.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function TextFieldShowcase() {
  const [name, setName] = useState(copy.showcaseName)
  const [email, setEmail] = useState(copy.showcaseEmail)
  const [isSent, setIsSent] = useState(false)
  const domain = email.split('@').at(1)
  const hasEnding = domain?.includes('.') == true
  const isEmailUnfinished = email != '' && hasEnding == false

  function handleSend() {
    setIsSent(true)
  }

  function handleUndo() {
    setIsSent(false)
  }

  if (isSent) {
    return (
      <ShowcaseSheet view="sent">
        <ShowcaseTitle>{copy.showcaseSent}</ShowcaseTitle>
        <Text style={styles.line}>{email}</Text>
        <Button
          entrance="none"
          label={copy.showcaseUndo}
          variant="outline"
          onPress={handleUndo}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="form">
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <TextField
        entrance="none"
        label={copy.showcaseNameLabel}
        placeholder={copy.showcaseNamePlaceholder}
        value={name}
        onChangeText={setName}
      />

      <TextField
        entrance="none"
        kind="email"
        invalid={isEmailUnfinished}
        label={copy.showcaseEmailLabel}
        placeholder={copy.showcaseEmailPlaceholder}
        value={email}
        onChangeText={setEmail}
      />

      {isEmailUnfinished && (
        <Text style={styles.error}>{copy.showcaseEmailError}</Text>
      )}

      <Button
        entrance="none"
        disabled={hasEnding == false || name == ''}
        label={copy.showcaseSend}
        onPress={handleSend}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  error: {
    marginTop: -16,
    color: design.destructiveInk,
    fontSize: 13,
  },
})
