import { StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { AddressSearchBox } from './box'
import { AddressSearchFields } from './fields'
import { type AddressSearchProps, useAddressSearch } from './parts'
import type { AddressField } from './rules'
import { englishAddressSearchWords } from './words'

export type {
  Address,
  AddressField,
  AddressPart,
  AddressSuggestion,
} from './rules'
export { listMissingParts } from './rules'
export type { AddressSearchFieldWords } from './words'

export function AddressSearch(settings: AddressSearchProps) {
  const {
    onSearch,
    onPick,
    errors = {},
    attribution,
    style,
    entrance,
  } = settings
  const search = useAddressSearch(settings)
  const styles = useStyles(createStyles)
  const { words, address } = search

  if (address == null) {
    return (
      <Entrance preset={entrance} style={[styles.whole, style]}>
        <CrossFade name="search">
          <AddressSearchBox
            attribution={attribution}
            label={words.address}
            words={words}
            placeholder={words.startTyping}
            startWords={search.startWords}
            unitWords={search.unitWords}
            onByHand={search.openByHand}
            onFound={search.openFoundAddress}
            onPick={onPick}
            onSearch={onSearch}
          />
        </CrossFade>
      </Entrance>
    )
  }

  // The same CrossFade as above, so the fields open where the search was.
  return (
    <Entrance preset={entrance} style={[styles.whole, style]}>
      <CrossFade name="fields">
        <View style={styles.heading}>
          <Text style={styles.title}>{words.address}</Text>
          <Button
            entrance="none"
            label={words.searchAgain}
            size="sm"
            style={styles.searchAgain}
            variant="ghost"
            onPress={search.searchAgain}
          />
        </View>

        <AddressSearchFields
          address={address}
          errors={errors}
          fields={search.fields}
          optionalLabel={words.optional}
          startPart={search.startPart}
          onAddressChange={search.changeAddress}
        />
      </CrossFade>
    </Entrance>
  )
}

export const AMERICAN_ADDRESS_FIELDS: readonly AddressField[] = [
  { part: 'street', label: englishAddressSearchWords.street },
  {
    part: 'extra',
    label: englishAddressSearchWords.apartment,
    optional: true,
  },
  { part: 'city', label: englishAddressSearchWords.city },
  { part: 'region', label: englishAddressSearchWords.state, width: 'half' },
  {
    part: 'postalCode',
    label: englishAddressSearchWords.zipCode,
    width: 'half',
  },
]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
