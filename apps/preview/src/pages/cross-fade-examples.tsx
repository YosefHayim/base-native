import { useState } from 'react'
import { Text } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { TextField } from 'touchmade/text-field'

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
