import { useEffect, useRef } from 'react'
import {
  StyleSheet,
  type TextInputInstance,
  type TextInputProps,
  View,
} from 'react-native'
import { ScreenField } from '../screens/screen-field'
import type { Address, AddressField, AddressPart } from './address-search-rules'

interface AddressSearchFieldsProps {
  address: Address
  fields: readonly AddressField[]
  errors: Partial<Record<AddressPart, string>>
  optionalLabel: string
  // The field that gets the caret when they appear, or none.
  startPart: AddressPart | null
  onAddressChange: (address: Address) => void
}

export function AddressSearchFields({
  address,
  fields,
  errors,
  optionalLabel,
  startPart,
  onAddressChange,
}: AddressSearchFieldsProps) {
  const inputs = useRef(new Map<AddressPart, TextInputInstance>())

  useEffect(
    function putCaretInFirstGap() {
      if (startPart != null) {
        inputs.current.get(startPart)?.focus()
      }
    },
    [startPart],
  )

  function goToNextField(fieldIndex: number) {
    const nextField = fields[fieldIndex + 1]

    if (nextField == null) {
      return
    }

    inputs.current.get(nextField.part)?.focus()
  }

  return (
    <View style={styles.grid}>
      {fields.map(function showField(field, fieldIndex) {
        const { part, label, optional = false, width = 'full' } = field
        const isLast = fieldIndex == fields.length - 1
        let shownLabel = label

        if (optional) {
          shownLabel = `${label} (${optionalLabel})`
        }

        function keepInput(input: TextInputInstance | null) {
          if (input == null) {
            inputs.current.delete(part)
            return
          }

          inputs.current.set(part, input)
        }

        function changePart(words: string) {
          onAddressChange({ ...address, [part]: words })
        }

        return (
          <View
            key={part}
            style={[styles.full, width == 'half' && styles.half]}
          >
            <ScreenField
              {...TYPING_HELP[part]}
              {...pickReturnKey(isLast)}
              autoCorrect={false}
              label={shownLabel}
              problem={errors[part]}
              ref={keepInput}
              value={address[part]}
              onChangeText={changePart}
              onSubmitEditing={function goOn() {
                goToNextField(fieldIndex)
              }}
            />
          </View>
        )
      })}
    </View>
  )
}

// What the phone may fill in by itself, and how its keyboard starts.
const TYPING_HELP: Readonly<Record<AddressPart, TextInputProps>> = {
  street: { autoComplete: 'address-line1', autoCapitalize: 'words' },
  extra: { autoComplete: 'address-line2', autoCapitalize: 'sentences' },
  city: { autoComplete: 'postal-address-locality', autoCapitalize: 'words' },
  region: { autoComplete: 'postal-address-region', autoCapitalize: 'words' },
  postalCode: { autoComplete: 'postal-code', autoCapitalize: 'characters' },
  country: { autoComplete: 'country', autoCapitalize: 'words' },
}

function pickReturnKey(isLast: boolean): TextInputProps {
  if (isLast) {
    return { returnKeyType: 'done', submitBehavior: 'blurAndSubmit' }
  }

  return { returnKeyType: 'next', submitBehavior: 'submit' }
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 12,
    rowGap: 10,
  },
  full: {
    width: '100%',
  },
  // Two of them share a line, also on the narrowest phone.
  half: {
    width: 'auto',
    minWidth: 96,
    flexBasis: 96,
    flexGrow: 1,
  },
})
