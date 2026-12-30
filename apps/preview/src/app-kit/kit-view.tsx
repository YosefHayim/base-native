import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { kitScreens } from 'touchmade/kit-command/kit-list.mjs'

import copy from '@/copy/app-kit.json'
import { StickyBox } from '@/design-editor/sticky-box'

import { EveryChoice } from './every-choice'
import { type AppKit, writeCode, writeKitAddress } from './kit-address'
import { KitCommands } from './kit-commands'
import { KitPhone } from './kit-phone'
import { KitSection } from './kit-section'
import { PickedList } from './picked-list'
import { rollMix } from './random-mix'
import { StartChoices } from './start-choices'

interface KitViewProps {
  kit: AppKit
  onKitChange: (kit: AppKit) => void
}

// The phone starts again with other picks, so it never stands on a screen that
// is gone.
interface PhoneStart {
  // The screen that was just picked. Null for the home screen.
  firstScreen: string | null
  count: number
}

interface WayBack {
  kit: AppKit
  lockedNames: readonly string[]
  // The address of the kit that came after it.
  leadsFrom: string
}

const NARROWEST_ROOM_BESIDE_PHONE = 620

// Pick, look at it on the phone, and take it with you.
export function KitView({ kit, onKitChange }: KitViewProps) {
  const [lockedNames, setLockedNames] = useState<readonly string[]>([])
  const [isColorMixLocked, setColorMixLocked] = useState(false)
  const [phoneStart, setPhoneStart] = useState<PhoneStart>({
    firstScreen: null,
    count: 0,
  })
  const [wayBack, setWayBack] = useState<WayBack | null>(null)
  const [viewWidth, setViewWidth] = useState(0)

  const { picks } = kit

  function handleLayout(event: LayoutChangeEvent) {
    const measuredWidth = event.nativeEvent.layout.width

    // Behind another tab it has no width, and keeps its place.
    if (measuredWidth > 0) {
      setViewWidth(measuredWidth)
    }
  }

  function startPhoneAgain(firstScreen: string | null) {
    setPhoneStart({ firstScreen, count: phoneStart.count + 1 })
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

  function handleToggle(name: string) {
    if (picks.includes(name)) {
      changePicks(leaveOut(picks, name))
      return
    }

    changePicks([...picks, name])

    const isScreen = kitScreens.some(function hasName(screen) {
      return screen.name == name
    })

    if (isScreen) {
      startPhoneAgain(name)
    }
  }

  function handleToggleLock(name: string) {
    if (lockedNames.includes(name)) {
      setLockedNames(leaveOut(lockedNames, name))
      return
    }

    setLockedNames([...lockedNames, name])
  }

  function handleToggleColorMixLock() {
    setColorMixLocked(isColorMixLocked == false)
  }

  function handleRandom() {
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

  function handleChooseSet(nextPicks: readonly string[]) {
    rememberWayBack({ ...kit, picks: nextPicks })
    changePicks(nextPicks)
  }

  function rememberWayBack(nextKit: AppKit) {
    setWayBack({ kit, lockedNames, leadsFrom: writeAddressText(nextKit) })
  }

  // Any other change after it ends the way back, so Undo never loses that one.
  const canUndo = wayBack?.leadsFrom == writeAddressText(kit)

  function handleUndo() {
    if (wayBack == null) {
      return
    }

    onKitChange(wayBack.kit)
    setLockedNames(wayBack.lockedNames)
    setWayBack(null)
    startPhoneAgain(null)
  }

  const start = (
    <StartChoices
      canRemove={picks.length > 0}
      canUndo={canUndo}
      onChooseSet={handleChooseSet}
      onRandom={handleRandom}
      onUndo={handleUndo}
    />
  )

  const phone = (
    <KitPhone
      firstScreen={phoneStart.firstScreen}
      kit={kit}
      startCount={phoneStart.count}
    />
  )

  const picked = (
    <>
      <KitSection line={copy.pickedLine} title={copy.pickedTitle}>
        <PickedList
          isColorMixLocked={isColorMixLocked}
          lockedNames={lockedNames}
          picks={picks}
          onRemove={handleToggle}
          onToggleColorMixLock={handleToggleColorMixLock}
          onToggleLock={handleToggleLock}
        />
      </KitSection>

      <KitSection line={readTakeLine(picks.length)} title={copy.takeTitle}>
        {picks.length > 0 && <KitCommands code={writeCode(kit)} />}
      </KitSection>
    </>
  )

  // The list of picks grows below the choices, so they never move.
  if (viewWidth >= NARROWEST_ROOM_BESIDE_PHONE) {
    return (
      <View style={styles.sideBySide} onLayout={handleLayout}>
        <View style={styles.column}>
          {start}
          <EveryChoice isShort={false} picks={picks} onToggle={handleToggle} />
          {picked}
        </View>
        <StickyBox place="phone">{phone}</StickyBox>
      </View>
    )
  }

  return (
    <View style={styles.stack} onLayout={handleLayout}>
      {viewWidth > 0 && (
        <>
          {start}
          <EveryChoice isShort={true} picks={picks} onToggle={handleToggle} />
          <View style={styles.middle}>{phone}</View>
          {picked}
        </>
      )}
    </View>
  )
}

function leaveOut(names: readonly string[], leftOutName: string) {
  return names.filter(function isAnother(name) {
    return name != leftOutName
  })
}

function writeAddressText(kit: AppKit) {
  return JSON.stringify(writeKitAddress(kit))
}

function readTakeLine(pickCount: number) {
  if (pickCount > 0) {
    return copy.takeLine
  }

  return copy.takeEmpty
}

const SECTION_GAP = 40
const VIEW_TOP = 12

const styles = StyleSheet.create({
  sideBySide: {
    width: '100%',
    paddingTop: VIEW_TOP,
    flexDirection: 'row',
    gap: SECTION_GAP,
  },
  column: {
    flex: 1,
    minWidth: 0,
    gap: SECTION_GAP,
  },
  stack: {
    width: '100%',
    paddingTop: VIEW_TOP,
    gap: SECTION_GAP,
  },
  middle: {
    alignItems: 'center',
  },
})
