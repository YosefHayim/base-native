import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/text-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
        <Text style={looks.title}>{copy.showcaseSent}</Text>
        <Text style={looks.line}>{email}</Text>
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
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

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
        <Text style={looks.error}>{copy.showcaseEmailError}</Text>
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

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  error: {
    marginTop: -16,
    color: design.destructive,
    fontSize: 13,
  },
})
