import { type ReactNode, useState } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  AddressSearchBox,
  type AddressSearchBoxLabels,
} from './address-search-box'
import { AddressSearchFields } from './address-search-fields'
import type {
  Address,
  AddressField,
  AddressPart,
  AddressSuggestion,
} from './address-search-rules'
import { Button } from './button'
import { CrossFade } from './cross-fade'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type {
  Address,
  AddressField,
  AddressPart,
  AddressSuggestion,
} from './address-search-rules'
export { listMissingParts } from './address-search-rules'

export interface AddressSearchLabels extends AddressSearchBoxLabels {
  searchAgain: string
  optional: string
}

interface AddressSearchProps {
  // Asks your address service. An apartment in the typed words is left out.
  onSearch: (search: string) => Promise<readonly AddressSuggestion[]>
  // Asks for the whole address of a result, for services that need two steps.
  onPick?: (suggestion: AddressSuggestion) => Promise<Partial<Address>>
  value?: Address | null
  defaultValue?: Address | null
  onValueChange?: (address: Address | null) => void
  // Which fields there are, in the order of the country.
  fields?: readonly AddressField[]
  errors?: Partial<Record<AddressPart, string>>
  label?: string
  placeholder?: string
  // The words that stand before an apartment, such as apt.
  unitWords?: readonly string[]
  // Under the results. Some address services ask for their name there.
  attribution?: ReactNode
  labels?: Partial<AddressSearchLabels>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function AddressSearch({
  onSearch,
  onPick,
  value,
  defaultValue = null,
  onValueChange,
  fields = AMERICAN_ADDRESS_FIELDS,
  errors = {},
  label = 'Address',
  placeholder = 'Start typing your street',
  unitWords = ENGLISH_UNIT_WORDS,
  attribution,
  labels: ownLabels,
  style,
  entrance = 'rise',
}: AddressSearchProps) {
  const looks = useLooks(describeLooks)
  const labels = { ...ENGLISH_LABELS, ...ownLabels }

  const [storedAddress, setStoredAddress] = useState(defaultValue)
  const [startPart, setStartPart] = useState<AddressPart | null>(null)
  const [startWords, setStartWords] = useState('')

  let address = storedAddress

  if (value !== undefined) {
    address = value
  }

  function changeAddress(nextAddress: Address | null) {
    setStoredAddress(nextAddress)
    onValueChange?.(nextAddress)
  }

  // No service knows the apartment, so the caret usually waits there.
  function openFoundAddress(foundAddress: Address) {
    const firstGap = fields.find(function isEmpty(field) {
      return foundAddress[field.part] == ''
    })

    if (firstGap != null) {
      setStartPart(firstGap.part)
    } else if (Platform.OS == 'web') {
      // Otherwise a second press of Enter would hit "Search again". A phone
      // would open its keyboard for nothing.
      setStartPart('street')
    } else {
      setStartPart(null)
    }

    changeAddress(foundAddress)
  }

  function openByHand(typedAddress: Address) {
    setStartPart('street')
    changeAddress(typedAddress)
  }

  function searchAgain() {
    setStartWords(address?.street ?? '')
    changeAddress(null)
  }

  if (address == null) {
    return (
      <Entrance preset={entrance} style={[looks.whole, style]}>
        <CrossFade name="search">
          <AddressSearchBox
            attribution={attribution}
            label={label}
            labels={labels}
            placeholder={placeholder}
            startWords={startWords}
            unitWords={unitWords}
            onByHand={openByHand}
            onFound={openFoundAddress}
            onPick={onPick}
            onSearch={onSearch}
          />
        </CrossFade>
      </Entrance>
    )
  }

  // The same CrossFade as above, so the fields open where the search was.
  return (
    <Entrance preset={entrance} style={[looks.whole, style]}>
      <CrossFade name="fields">
        <View style={looks.heading}>
          <Text style={looks.title}>{label}</Text>
          <Button
            entrance="none"
            label={labels.searchAgain}
            size="sm"
            style={looks.searchAgain}
            variant="ghost"
            onPress={searchAgain}
          />
        </View>

        <AddressSearchFields
          address={address}
          errors={errors}
          fields={fields}
          optionalLabel={labels.optional}
          startPart={startPart}
          onAddressChange={changeAddress}
        />
      </CrossFade>
    </Entrance>
  )
}

export const AMERICAN_ADDRESS_FIELDS: readonly AddressField[] = [
  { part: 'street', label: 'Street and number' },
  { part: 'extra', label: 'Apartment or floor', optional: true },
  { part: 'city', label: 'City' },
  { part: 'region', label: 'State', width: 'half' },
  { part: 'postalCode', label: 'ZIP code', width: 'half' },
]

const ENGLISH_UNIT_WORDS = ['apt', 'apartment', 'unit', 'suite', 'ste', 'flat']

const ENGLISH_LABELS: AddressSearchLabels = {
  byHand: 'Enter it by hand',
  searchAgain: 'Search again',
  clear: 'Clear',
  searching: 'Searching',
  optional: 'optional',
  noMatch: 'No address found. Check the spelling, or enter it by hand.',
  failed: 'The search is not working right now.',
  tryAgain: 'Try again',
  found: function countResults(count) {
    if (count == 1) {
      return '1 address found'
    }

    return `${count} addresses found`
  },
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    heading: {
      minHeight: 40,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    title: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    // Its word, not its plate, ends where the fields end.
    searchAgain: {
      marginEnd: -theme.buttonPaddingSmall,
    },
  })

  return looks
}

prepareLooks(describeLooks)
