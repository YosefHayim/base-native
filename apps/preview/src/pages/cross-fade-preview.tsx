import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { Text } from 'react-native'

export function FormAndThanks() {
  const [email, setEmail] = useState('')
  const [isSent, setIsSent] = useState(false)

  function send() {
    setIsSent(true)
  }

  function change() {
    setIsSent(false)
  }

  if (isSent) {
    return (
      <CrossFade name="thanks">
        <Text>Thank you</Text>
        <Button
          entrance="none"
          label="Change"
          onPress={change}
          variant="outline"
        />
      </CrossFade>
    )
  }

  return (
    <CrossFade name="form">
      <TextField
        entrance="none"
        label="Email"
        onChangeText={setEmail}
        placeholder="name@company.com"
        value={email}
      />
      <Button entrance="none" label="Send" onPress={send} />
    </CrossFade>
  )
}
