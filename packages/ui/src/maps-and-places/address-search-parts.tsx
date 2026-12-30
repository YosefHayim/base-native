import { type ReactNode, useState } from 'react'
import { Platform, type StyleProp, type ViewStyle } from 'react-native'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  type Address,
  type AddressField,
  type AddressPart,
  type AddressSuggestion,
  ENGLISH_UNIT_WORDS,
} from './address-search-rules'
import {
  type AddressSearchWords,
  englishAddressSearchWords,
} from './address-search-words'

export interface AddressSearchProps {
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

export function useAddressSearch({
  value,
  defaultValue = null,
  onValueChange,
  fields: passedFields,
  label: passedLabel,
  placeholder: passedPlaceholder,
  unitWords = ENGLISH_UNIT_WORDS,
  words: passedWords,
}: AddressSearchProps) {
  const words = useWords('addressSearch', englishAddressSearchWords, {
    ...passedWords,
    address: passedLabel ?? passedWords?.address,
    startTyping: passedPlaceholder ?? passedWords?.startTyping,
  })
  const translatedFields: readonly AddressField[] = [
    { part: 'street', label: words.street },
    { part: 'extra', label: words.apartment, optional: true },
    { part: 'city', label: words.city },
    { part: 'region', label: words.state, width: 'half' },
    { part: 'postalCode', label: words.zipCode, width: 'half' },
  ]
  const fields = passedFields ?? translatedFields

  const [address, changeAddress] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [startPart, setStartPart] = useState<AddressPart | null>(null)
  const [startWords, setStartWords] = useState('')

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

  return {
    words,
    fields,
    unitWords,
    address,
    startPart,
    startWords,
    changeAddress,
    openFoundAddress,
    openByHand,
    searchAgain,
  }
}
