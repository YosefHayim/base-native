import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { useMovedRowGuard } from '../../hooks/use-moved-row-guard'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRadioKeys } from '../../hooks/use-radio-keys'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { useAddressBookNow, useDefaultAddress } from '../use-default-address'
import { useUndoRemoval } from '../use-undo-removal'
import {
  canSendTo,
  readDefaultAddress,
  readNextDefault,
  type SavedAddress,
} from './rules'
import { type AddressBookWords, englishAddressBookWords } from './words'

export interface AddressBookProps {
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

export function useAddressBook({
  addresses,
  value,
  defaultValue = null,
  onValueChange,
  defaultAddressId,
  onDefaultAddressChange,
  onEditPress,
  onRemove,
  undoSeconds = 8,
  label,
  words: passedWords,
}: AddressBookProps) {
  const vibrate = useVibration()
  const words = useWords('addressBook', englishAddressBookWords, passedWords)

  const [chosenId, changeChoice] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [unfoldedId, setUnfoldedId] = useState<string | null>(null)
  // The chosen address that was removed. Undo chooses it again.
  const [unchosenId, setUnchosenId] = useState<string | null>(null)
  const [spokenWords, setSpokenWords] = useState('')
  const { wantedDefaultId, changeDefault } = useDefaultAddress({
    defaultAddressId,
    onDefaultAddressChange,
  })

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

  function isWaitingForUndo(addressId: string) {
    return removals[addressId] == 'waiting'
  }

  function readRemovedRow(address: SavedAddress) {
    const { id } = address

    return {
      milliseconds: removal.undoMilliseconds,
      undoLabel: words.undo,
      words: describeRemoval(address),
      onHoldChange(isHeld: boolean) {
        removal.changeHold(id, isHeld)
      },
      onUndo() {
        if (areRowsStill()) {
          bringBack(id)
        }
      },
    }
  }

  function readRow(address: SavedAddress) {
    const { id } = address
    const isDefault = id == defaultAddress?.id
    const canChangeDefault =
      isDefault == false && onDefaultAddressChange != null

    return {
      address,
      isChosen: id == chosenId && usableIds.includes(id),
      isDefault,
      isUnfolded: id == unfoldedId,
      words,
      radioParts: readRadioParts(id),
      onChoose() {
        if (areRowsStill()) {
          chooseAddress(id)
        }
      },
      onEdit:
        onEditPress &&
        function edit() {
          onEditPress(id)
        },
      onMakeDefault: pickHandler(canChangeDefault, function chooseDefault() {
        makeDefault(address)
      }),
      onRemove: pickHandler(onRemove != null, function remove() {
        if (areRowsStill()) {
          startRemoving(address)
        }
      }),
      onUnfold() {
        toggleActions(id)
      },
    }
  }

  return {
    words,
    title: label ?? words.sendTo,
    shownAddresses,
    removals,
    waitingIds,
    removal,
    spokenWords,
    pressParts,
    isWaitingForUndo,
    readRemovedRow,
    readRow,
  }
}

interface AddAddressButtonProps {
  label: string
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function AddAddressButton({
  label,
  onPress,
  style,
  pressedStyle,
  children,
}: AddAddressButtonProps) {
  function pickLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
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
