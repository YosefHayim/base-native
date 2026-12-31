import { StyleSheet, View } from 'react-native'
import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { PlusIcon } from '../icons/single/plus-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { SavedCardsRemovedRow, UndoTime } from '../shop/saved-cards-removed-row'
import { Text } from '../words-and-labels/text'
import {
  AddAddressButton,
  type AddressBookProps,
  useAddressBook,
} from './address-book-parts'
import { AddressBookRow } from './address-book-row'
import type { SavedAddress } from './address-book-rules'

export type { SavedAddress } from './address-book-rules'
export type { AddressBookWords } from './address-book-words'

export function AddressBook(settings: AddressBookProps) {
  const { onAddPress, style, entrance } = settings
  const book = useAddressBook(settings)
  const styles = useStyles(createStyles)
  const { words, title, shownAddresses, removal } = book

  function showRow(address: SavedAddress) {
    if (book.isWaitingForUndo(address.id)) {
      return <SavedCardsRemovedRow {...book.readRemovedRow(address)} />
    }

    return <AddressBookRow {...book.readRow(address)} />
  }

  return (
    <Entrance preset={entrance} style={[styles.whole, style]}>
      <Text style={styles.title}>{title}</Text>

      <View {...book.pressParts} style={styles.list}>
        <View accessibilityLabel={title} role="radiogroup">
          {shownAddresses.map(function showAddress(address, place) {
            return (
              <View key={address.id} style={place > 0 && styles.ruled}>
                <CrossFade name={book.removals[address.id] ?? 'address'}>
                  {showRow(address)}
                </CrossFade>

                {address.id == removal.failedId && (
                  <Text style={styles.failed}>{words.notRemoved}</Text>
                )}
              </View>
            )
          })}
        </View>

        {shownAddresses.length == 0 && (
          <Text style={styles.empty}>{words.empty}</Text>
        )}

        {onAddPress != null && (
          <View style={styles.ruled}>
            <AddAddressButton
              label={words.add}
              onPress={onAddPress}
              pressedStyle={styles.pressed}
              style={styles.add}
            >
              <PlusIcon color="foreground" height={20} width={20} />
              <Text style={styles.addLabel}>{words.add}</Text>
            </AddAddressButton>
          </View>
        )}
      </View>

      {book.waitingIds.map(function countUndoTime(addressId) {
        return (
          <UndoTime
            key={addressId}
            isHeld={removal.heldIds.includes(addressId)}
            milliseconds={removal.undoMilliseconds}
            onEnd={function end() {
              removal.removeForGood(addressId)
            }}
          />
        )
      })}

      <Announcement words={book.spokenWords} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    title: {
      paddingBottom: 10,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    list: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    ruled: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    empty: {
      paddingHorizontal: 12,
      paddingVertical: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    failed: {
      paddingStart: 44,
      paddingEnd: 12,
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    add: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 12,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    pressed: {
      backgroundColor: design.accent,
    },
    addLabel: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
