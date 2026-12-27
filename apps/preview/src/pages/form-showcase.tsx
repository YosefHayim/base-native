import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from 'base-native/form'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'base-native/input-group'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/form.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function FormShowcase() {
  const [merchant, setMerchant] = useState(copy.showcaseMerchant)
  const [amount, setAmount] = useState('')
  const [hasTriedToFile, setHasTriedToFile] = useState(false)
  const [isFiled, setIsFiled] = useState(false)
  const merchantError = readMissingError(merchant, copy.showcaseMerchantError)
  const amountError = readMissingError(amount, copy.showcaseAmountError)

  function readMissingError(typed: string, message: string) {
    if (hasTriedToFile && typed == '') {
      return message
    }

    return null
  }

  function handleFile() {
    setHasTriedToFile(true)

    if (merchant == '' || amount == '') {
      return
    }

    setIsFiled(true)
  }

  function handleAnother() {
    setAmount('')
    setHasTriedToFile(false)
    setIsFiled(false)
  }

  if (isFiled) {
    return (
      <ShowcaseSheet>
        <Text style={looks.title}>{copy.showcaseFiled}</Text>
        <Text style={looks.line}>
          {merchant}, {copy.showcaseCurrency}
          {amount}
        </Text>
        <Button
          entrance="none"
          label={copy.showcaseAnother}
          variant="outline"
          onPress={handleAnother}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <Form entrance="none">
        <FormField error={merchantError} name="merchant">
          <FormItem>
            <FormLabel>{copy.showcaseMerchantLabel}</FormLabel>
            <FormControl>
              <InputGroup entrance="none" invalid={merchantError != null}>
                <InputGroupInput value={merchant} onChangeText={setMerchant} />
              </InputGroup>
            </FormControl>
          </FormItem>
        </FormField>

        <FormField error={amountError} name="amount">
          <FormItem>
            <FormLabel>{copy.showcaseAmountLabel}</FormLabel>
            <FormControl>
              <InputGroup entrance="none" invalid={amountError != null}>
                <InputGroupAddon>
                  <InputGroupText>{copy.showcaseCurrency}</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  placeholder={copy.showcaseAmountPlaceholder}
                  value={amount}
                  onChangeText={setAmount}
                />
              </InputGroup>
            </FormControl>
          </FormItem>
        </FormField>
      </Form>

      <Button
        entrance="none"
        label={copy.showcaseSubmit}
        onPress={handleFile}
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
})
