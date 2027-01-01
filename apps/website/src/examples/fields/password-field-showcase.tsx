import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { PasswordField, type PasswordRule } from 'touchmade/password-field'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/password-field.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
        <View style={styles.heading}>
          <ShowcaseTitle>{copy.welcome}</ShowcaseTitle>
          <Text style={styles.line}>{copy.welcomeLine}</Text>
        </View>
        <Button label={copy.again} variant="outline" onPress={startOver} />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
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

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
