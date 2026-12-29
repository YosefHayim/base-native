import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useMovedRowGuard } from '../hooks/use-moved-row-guard'
import { useRadioKeys } from '../hooks/use-radio-keys'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { SavedCardsRemovedRow, UndoTime } from '../shop/saved-cards-removed-row'
import { AddressBookRow, type AddressBookRowWords } from './address-book-row'
import {
  canSendTo,
  readDefaultAddress,
  readNextDefault,
  type SavedAddress,
} from './address-book-rules'
import { useAddressBookNow, useDefaultAddress } from './use-default-address'
import { useUndoRemoval } from './use-undo-removal'

export type { SavedAddress } from './address-book-rules'

export interface AddressBookWords extends AddressBookRowWords {
  // Over the addresses, unless they have their own label.
  sendTo: string
  add: string
  undo: string
  empty: string
  notRemoved: string
  removed: (name: string) => string
  // The default was removed, and the first address left took its place.
  nextDefault: (name: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    addressBook: AddressBookWords
  }
}

interface AddressBookProps {
  addresses: readonly SavedAddress[]
  // The address for this order.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (addressId: string | null) => void
  // The address that new orders start with.
  defaultAddressId?: string | null
  onDefaultAddressChange?: (addressId: string | null) => void
  onAddPress?: () => void
  onEditPress?: (addressId: string) => void
  // Runs when the time to undo is over, or when the screen is left before.
  onRemove?: (addressId: string) => Promise<void> | void
  undoSeconds?: number
  label?: string
  words?: SomeWords<AddressBookWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function AddressBook({
  addresses,
  value,
  defaultValue = null,
  onValueChange,
  defaultAddressId,
  onDefaultAddressChange,
  onAddPress,
  onEditPress,
  onRemove,
  undoSeconds = 8,
  label,
  words: ownWords,
  style,
  entrance,
}: AddressBookProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const words = useWords('addressBook', englishWords, ownWords)
  const title = label ?? words.sendTo

  const [storedId, setStoredId] = useState(defaultValue)
  const [unfoldedId, setUnfoldedId] = useState<string | null>(null)
  // The chosen address that was removed. Undo chooses it again.
  const [unchosenId, setUnchosenId] = useState<string | null>(null)
  const [spokenWords, setSpokenWords] = useState('')
  const { wantedDefaultId, changeDefault } = useDefaultAddress({
    defaultAddressId,
    onDefaultAddressChange,
  })

  let chosenId = storedId

  if (value !== undefined) {
    chosenId = value
  }

  const removal = useUndoRemoval({
    undoSeconds,
    onRemove: removeAddress,
    onFail: function sayFailure() {
      setSpokenWords(words.notRemoved)
    },
  })
  const { removals, waitingIds } = removal

  const shownAddresses = addresses.filter(function isStillThere(address) {
    return removals[address.id] != 'gone'
  })
  const stayingAddresses = addresses.filter(function isNotRemoved(address) {
    return removals[address.id] == null
  })
  const readAddressBookNow = useAddressBookNow({
    wantedDefaultId,
    stayingAddresses,
  })
  const defaultAddress = readDefaultAddress(stayingAddresses, wantedDefaultId)
  const usableIds = stayingAddresses
    .filter(canSendTo)
    .map(function readId(address) {
      return address.id
    })
  const shownIds = shownAddresses.map(function readId(address) {
    return address.id
  })
  const { areRowsStill, pressParts } = useMovedRowGuard(shownIds.join(' '))
  const readRadioParts = useRadioKeys({
    ids: usableIds,
    chosenId,
    onChoose: chooseAddress,
  })

  function changeChoice(addressId: string | null) {
    setStoredId(addressId)
    onValueChange?.(addressId)
  }

  function chooseAddress(addressId: string) {
    setUnchosenId(null)

    if (addressId != chosenId) {
      vibrate('tick')
      changeChoice(addressId)
    }
  }

  function makeDefault(address: SavedAddress) {
    setUnfoldedId(null)
    setSpokenWords(words.nextDefault(address.name))
    changeDefault(address.id)
  }

  function toggleActions(addressId: string) {
    if (addressId == unfoldedId) {
      setUnfoldedId(null)
      return
    }

    setUnfoldedId(addressId)
  }

  // A parcel never goes to another address by itself: after this none is chosen.
  function startRemoving(address: SavedAddress) {
    removal.startRemoving(address.id)
    setUnfoldedId(null)
    setSpokenWords(describeRemoval(address))

    if (address.id == chosenId) {
      setUnchosenId(address.id)
      changeChoice(null)
    }
  }

  function bringBack(addressId: string) {
    removal.bringBack(addressId)
    setSpokenWords('')

    if (addressId == unchosenId && chosenId == null) {
      setUnchosenId(null)
      changeChoice(addressId)
    }
  }

  async function removeAddress(addressId: string) {
    await onRemove?.(addressId)

    const now = readAddressBookNow()
    const wasDefault =
      readDefaultAddress(addresses, wantedDefaultId)?.id == addressId

    if (wasDefault && now.wantedDefaultId == wantedDefaultId) {
      const nextDefault = readDefaultAddress(now.stayingAddresses, null)

      changeDefault(nextDefault?.id ?? null)
    }
  }

  function describeRemoval(address: SavedAddress): string {
    const removedWords = words.removed(address.name)
    const presentAddresses = addresses.filter(function isPresent({ id }) {
      return id == address.id || removals[id] == null
    })
    const nextDefault = readNextDefault(
      presentAddresses,
      wantedDefaultId,
      address.id,
    )

    if (nextDefault == null) {
      return removedWords
    }

    return `${removedWords} ${words.nextDefault(nextDefault.name)}`
  }

  function showRow(address: SavedAddress) {
    const { id } = address

    if (removals[id] == 'waiting') {
      return (
        <SavedCardsRemovedRow
          milliseconds={removal.undoMilliseconds}
          undoLabel={words.undo}
          words={describeRemoval(address)}
          onHoldChange={function hold(isHeld) {
            removal.changeHold(id, isHeld)
          }}
          onUndo={function undo() {
            if (areRowsStill()) {
              bringBack(id)
            }
          }}
        />
      )
    }

    const isDefault = id == defaultAddress?.id
    const canChangeDefault =
      isDefault == false && onDefaultAddressChange != null

    return (
      <AddressBookRow
        address={address}
        isChosen={id == chosenId && usableIds.includes(id)}
        isDefault={isDefault}
        isUnfolded={id == unfoldedId}
        words={words}
        radioParts={readRadioParts(id)}
        onChoose={function choose() {
          if (areRowsStill()) {
            chooseAddress(id)
          }
        }}
        onEdit={
          onEditPress &&
          function edit() {
            onEditPress(id)
          }
        }
        onMakeDefault={pickHandler(canChangeDefault, function chooseDefault() {
          makeDefault(address)
        })}
        onRemove={pickHandler(onRemove != null, function remove() {
          if (areRowsStill()) {
            startRemoving(address)
          }
        })}
        onUnfold={function unfold() {
          toggleActions(id)
        }}
      />
    )
  }

  function pickAddLook({ pressed }: PressableStateCallbackType) {
    return [looks.add, pressed && looks.pressed]
  }

  return (
    <Entrance preset={entrance} style={[looks.whole, style]}>
      <Text style={looks.title}>{title}</Text>

      <View {...pressParts} style={looks.list}>
        <View accessibilityLabel={title} role="radiogroup">
          {shownAddresses.map(function showAddress(address, place) {
            return (
              <View key={address.id} style={place > 0 && looks.ruled}>
                <CrossFade name={removals[address.id] ?? 'address'}>
                  {showRow(address)}
                </CrossFade>

                {address.id == removal.failedId && (
                  <Text style={looks.failed}>{words.notRemoved}</Text>
                )}
              </View>
            )
          })}
        </View>

        {shownAddresses.length == 0 && (
          <Text style={looks.empty}>{words.empty}</Text>
        )}

        {onAddPress != null && (
          <View style={looks.ruled}>
            <Pressable
              accessibilityLabel={words.add}
              accessibilityRole="button"
              style={pickAddLook}
              onPress={onAddPress}
            >
              <Icon color="foreground" height={20} name="plus" width={20} />
              <Text style={looks.addLabel}>{words.add}</Text>
            </Pressable>
          </View>
        )}
      </View>

      {waitingIds.map(function countUndoTime(addressId) {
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

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

const englishWords = {
  sendTo: 'Send to',
  add: 'Add an address',
  defaultAddress: 'Default',
  edit: 'Edit',
  makeDefault: 'Make default',
  remove: 'Remove',
  empty: 'No saved addresses yet',
  notRemoved: 'This address could not be removed. Try again.',
  removed(name: string) {
    return `${name} removed.`
  },
  nextDefault(name: string) {
    return `${name} is the default now.`
  },
  // Only heard, with a screen reader.
  moreFor(name: string) {
    return `More for ${name}`
  },
}

function pickHandler(
  isOffered: boolean,
  handler: () => void,
): (() => void) | undefined {
  if (isOffered) {
    return handler
  }

  return undefined
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
