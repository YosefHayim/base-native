import { useState } from 'react'
import { kitScreens } from 'touchmade-command/kit-list'

import { type AppKit, writeKitAddress } from './kit-address'
import { rollMix } from './random-mix'

interface KitPicksProps {
  kit: AppKit
  onKitChange: (kit: AppKit) => void
}

// The phone starts again with other picks, so it never stands on a screen that
// is gone.
export interface PhoneStart {
  // What was just picked or pressed on the shelf, so the phone shows it. Null
  // after any other change.
  pickedName: string | null
  count: number
}

interface WayBack {
  kit: AppKit
  lockedNames: readonly string[]
  // The address of the kit that came after it.
  leadsFrom: string
}

export function useKitPicks({ kit, onKitChange }: KitPicksProps) {
  const [lockedNames, setLockedNames] = useState<readonly string[]>([])
  const [isColorMixLocked, setColorMixLocked] = useState(false)
  const [phoneStart, setPhoneStart] = useState<PhoneStart>({
    pickedName: null,
    count: 0,
  })
  const [wayBack, setWayBack] = useState<WayBack | null>(null)

  const { picks } = kit

  function startPhoneAgain(pickedName: string | null) {
    setPhoneStart({ pickedName, count: phoneStart.count + 1 })
  }

  function changePicks(nextPicks: readonly string[]) {
    onKitChange({ ...kit, picks: nextPicks })
    startPhoneAgain(null)
    setLockedNames(
      lockedNames.filter(function isStillPicked(name) {
        return nextPicks.includes(name)
      }),
    )
  }

  function toggle(name: string) {
    if (picks.includes(name)) {
      changePicks(leaveOut(picks, name))

      return
    }

    changePicks([...picks, name])
    startPhoneAgain(name)
  }

  function toggleLock(name: string) {
    if (lockedNames.includes(name)) {
      setLockedNames(leaveOut(lockedNames, name))

      return
    }

    setLockedNames([...lockedNames, name])
  }

  function toggleColorMixLock() {
    setColorMixLocked(isColorMixLocked == false)
  }

  function rememberWayBack(nextKit: AppKit) {
    setWayBack({ kit, lockedNames, leadsFrom: writeAddressText(nextKit) })
  }

  function rollRandom() {
    const mix = rollMix({
      ...kit,
      lockedNames,
      isColorMixLocked,
      random: Math.random,
    })

    rememberWayBack(mix)
    onKitChange(mix)
    startPhoneAgain(null)
  }

  function chooseSet(nextPicks: readonly string[]) {
    rememberWayBack({ ...kit, picks: nextPicks })
    changePicks(nextPicks)
  }

  function undo() {
    if (wayBack == null) {
      return
    }

    onKitChange(wayBack.kit)
    setLockedNames(wayBack.lockedNames)
    setWayBack(null)
    startPhoneAgain(null)
  }

  return {
    lockedNames,
    isColorMixLocked,
    phoneStart,
    // Any other change after it ends the way back, so Undo never loses that one.
    canUndo: wayBack?.leadsFrom == writeAddressText(kit),
    toggle,
    showOnPhone: startPhoneAgain,
    toggleLock,
    toggleColorMixLock,
    rollRandom,
    chooseSet,
    undo,
  }
}

export function isScreenName(name: string) {
  return kitScreens.some(function hasName(screen) {
    return screen.name == name
  })
}

function leaveOut(names: readonly string[], leftOutName: string) {
  return names.filter(function isAnother(name) {
    return name != leftOutName
  })
}

function writeAddressText(kit: AppKit) {
  return JSON.stringify(writeKitAddress(kit))
}
