import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { PasswordField, type PasswordRule } from 'base-native/password-field'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/password-field.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export const accountRules: PasswordRule[] = [
  {
    id: 'length',
    label: copy.ruleLength,
    check: function isLongEnough(typedPassword) {
      return typedPassword.length >= 10
    },
  },
  {
    id: 'number',
    label: copy.ruleNumber,
    check: function hasNumber(typedPassword) {
      return Array.from(typedPassword).some(function isDigit(character) {
        return '0123456789'.includes(character)
      })
    },
  },
  {
    id: 'case',
    label: copy.ruleCase,
    check: function hasBothCases(typedPassword) {
      return (
        typedPassword != typedPassword.toLowerCase() &&
        typedPassword != typedPassword.toUpperCase()
      )
    },
  },
]

export function PasswordFieldShowcase() {
  const [email, setEmail] = useState(copy.email)
  const [password, setPassword] = useState('')
  const [isCreated, setIsCreated] = useState(false)
  const isEveryRuleMet = accountRules.every(function isMet(rule) {
    return rule.check(password)
  })

  function createAccount() {
    setIsCreated(true)
  }

  function startOver() {
    setPassword('')
    setIsCreated(false)
  }

  if (isCreated) {
    return (
      <ShowcaseSheet>
        <View style={looks.heading}>
          <Text style={looks.title}>{copy.welcome}</Text>
          <Text style={looks.line}>{copy.welcomeLine}</Text>
        </View>
        <Button label={copy.again} variant="outline" onPress={startOver} />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <TextField
        entrance="none"
        kind="email"
        label={copy.emailLabel}
        placeholder={copy.emailPlaceholder}
        value={email}
        onChangeText={setEmail}
      />

      <PasswordField
        label={copy.passwordLabel}
        placeholder={copy.passwordPlaceholder}
        purpose="new"
        rules={accountRules}
        value={password}
        onValueChange={setPassword}
      />

      <Button
        disabled={!isEveryRuleMet}
        entrance="none"
        label={copy.create}
        onPress={createAccount}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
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
})
