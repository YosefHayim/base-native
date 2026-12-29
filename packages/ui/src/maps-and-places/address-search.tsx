import { type ReactNode, useState } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  AddressSearchBox,
  type AddressSearchBoxWords,
} from './address-search-box'
import { AddressSearchFields } from './address-search-fields'
import {
  type Address,
  type AddressField,
  type AddressPart,
  type AddressSuggestion,
  ENGLISH_UNIT_WORDS,
} from './address-search-rules'

export type {
  Address,
  AddressField,
  AddressPart,
  AddressSuggestion,
} from './address-search-rules'
export { listMissingParts } from './address-search-rules'

export interface AddressSearchFieldWords extends AddressSearchBoxWords {
  searchAgain: string
  optional: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    addressSearch: AddressSearchWords
  }
}

interface AddressSearchWords extends AddressSearchFieldWords {
  address: string
  startTyping: string
  street: string
  apartment: string
  city: string
  state: string
  zipCode: string
}

const englishWords = {
  address: 'Address',
  startTyping: 'Start typing your street',
  street: 'Street and number',
  apartment: 'Apartment or floor',
  city: 'City',
  state: 'State',
  zipCode: 'ZIP code',
  byHand: 'Enter it by hand',
  searchAgain: 'Search again',
  optional: 'optional',
  noMatch: 'No address found. Check the spelling, or enter it by hand.',
  failed: 'The search is not working right now.',
  // Only heard, with a screen reader.
  clear: 'Clear',
  searching: 'Searching',
  found(count: number) {
    if (count == 1) {
      return '1 address found'
    }

    return `${count} addresses found`
  },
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
  words?: SomeWords<AddressSearchWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function AddressSearch({
  onSearch,
  onPick,
  value,
  defaultValue = null,
  onValueChange,
  fields: ownFields,
  errors = {},
  label: ownLabel,
  placeholder: ownPlaceholder,
  unitWords = ENGLISH_UNIT_WORDS,
  attribution,
  words: ownWords,
  style,
  entrance,
}: AddressSearchProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('addressSearch', englishWords, {
    ...ownWords,
    address: ownLabel ?? ownWords?.address,
    startTyping: ownPlaceholder ?? ownWords?.startTyping,
  })
  const label = words.address
  const placeholder = words.startTyping
  const translatedFields: readonly AddressField[] = [
    { part: 'street', label: words.street },
    { part: 'extra', label: words.apartment, optional: true },
    { part: 'city', label: words.city },
    { part: 'region', label: words.state, width: 'half' },
    { part: 'postalCode', label: words.zipCode, width: 'half' },
  ]
  const fields = ownFields ?? translatedFields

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
            words={words}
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
            label={words.searchAgain}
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
          optionalLabel={words.optional}
          startPart={startPart}
          onAddressChange={changeAddress}
        />
      </CrossFade>
    </Entrance>
  )
}

export const AMERICAN_ADDRESS_FIELDS: readonly AddressField[] = [
  { part: 'street', label: englishWords.street },
  { part: 'extra', label: englishWords.apartment, optional: true },
  { part: 'city', label: englishWords.city },
  { part: 'region', label: englishWords.state, width: 'half' },
  { part: 'postalCode', label: englishWords.zipCode, width: 'half' },
]

function describeLooks(design: Design) {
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
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    // Its word, not its plate, ends where the fields end.
    searchAgain: {
      marginEnd: -design.buttonPaddingSmall,
    },
  })

  return looks
}

prepareLooks(describeLooks)
