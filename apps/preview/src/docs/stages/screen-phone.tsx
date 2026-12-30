import { type ReactNode, useContext, useLayoutEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'
import {
  type PhoneGround,
  ScreenGroundContext,
  type WindowGround,
} from '@/docs/component-page/stage/stage-state'
import { ThemeScope } from '@/docs/theme/theme-scope'
import en from '@/en.json'
import { type PhoneKind, PhoneStage } from './phone-stage'
import { StartAgain } from './start-again'
import { WalkNote, type WalkNoteWords } from './walk-note'

// Below this the words of Start again would push the hint away.
const NARROWEST_ROOM_FOR_NOTE = 300
const GAP_BETWEEN_NOTES = 16

interface ScreenPhoneProps {
  // What to try on it, such as the password that works.
  hint?: string | undefined
  isFull?: boolean
  hasLightSigns?: boolean
  // Shows a button below the phone, in the place of the hint.
  onStartAgain?: () => void
  // Changes with the screens of a walk, and stays beside that button.
  walkHint?: string | undefined
  // The phone and its app can be dark on a light page. Null follows the page.
  themeMode?: ThemeMode | null
  children: ReactNode
}

// One whole screen on a phone that people can use. The stage of a page picks
// the phone, and elsewhere the phone has its own switch.
export function ScreenPhone({
  hint,
  isFull = false,
  hasLightSigns = false,
  onStartAgain,
  walkHint,
  themeMode = null,
  children,
}: ScreenPhoneProps) {
  const ground = useContext(ScreenGroundContext)
  let walkNote: WalkNoteWords | null = null

  if (walkHint != null) {
    walkNote = { hint: walkHint, onStartAgain: onStartAgain ?? null }
  }

  if (ground == null) {
    return (
      <PhoneWithSwitch
        hasLightSigns={hasLightSigns}
        hint={hint}
        isFull={isFull}
        themeMode={themeMode}
        walkNote={walkNote}
        onStartAgain={onStartAgain}
      >
        {children}
      </PhoneWithSwitch>
    )
  }

  if (ground.kind == 'window') {
    return (
      <WindowOnStage ground={ground} walkNote={walkNote}>
        <ThemeScope themeMode={themeMode}>{children}</ThemeScope>
      </WindowOnStage>
    )
  }

  return (
    <PhoneOnStage
      ground={ground}
      hasLightSigns={hasLightSigns}
      hint={hint}
      isFull={isFull}
      themeMode={themeMode}
      walkNote={walkNote}
      onStartAgain={onStartAgain}
    >
      {children}
    </PhoneOnStage>
  )
}

interface WindowOnStageProps {
  ground: WindowGround
  walkNote: WalkNoteWords | null
  children: ReactNode
}

function WindowOnStage({ ground, walkNote, children }: WindowOnStageProps) {
  const { onNoteChange } = ground
  const hint = walkNote?.hint
  const onStartAgain = walkNote?.onStartAgain ?? null

  // Before the first drawing, so the window doesn't change its size after it.
  useLayoutEffect(
    function tellNote() {
      if (hint == null) {
        onNoteChange?.(null)
        return
      }

      onNoteChange?.({ hint, onStartAgain })
    },
    [hint, onStartAgain, onNoteChange],
  )

  return <View style={styles.window}>{children}</View>
}

interface PhoneOnStageProps {
  ground: PhoneGround
  hint: string | undefined
  walkNote: WalkNoteWords | null
  isFull: boolean
  hasLightSigns: boolean
  themeMode: ThemeMode | null
  onStartAgain: (() => void) | undefined
  children: ReactNode
}

function PhoneOnStage({
  ground,
  hint,
  walkNote,
  isFull,
  hasLightSigns,
  themeMode,
  onStartAgain,
  children,
}: PhoneOnStageProps) {
  const { device, phoneWidth, slotWidth, onHint } = ground
  const besidePhone = (slotWidth - GAP_BETWEEN_NOTES - phoneWidth) / 2
  let shownHint = hint

  if (hint != null && onStartAgain != null) {
    shownHint = ''
  }

  if (walkNote != null) {
    shownHint = ''
  }

  // Before the first drawing, so the phone doesn't change its size after it.
  useLayoutEffect(
    function tellHint() {
      onHint(device, shownHint)
    },
    [device, shownHint, onHint],
  )

  return (
    <View>
      <ThemeScope themeMode={themeMode}>
        <PhoneStage
          device={device}
          hasLightSigns={hasLightSigns}
          isFull={isFull}
          width={phoneWidth}
        >
          {children}
        </PhoneStage>
      </ThemeScope>

      {walkNote != null && (
        <View
          style={[
            styles.belowPhone,
            { left: -besidePhone, right: -besidePhone },
          ]}
        >
          <WalkNote
            {...walkNote}
            isNarrow={slotWidth < NARROWEST_ROOM_FOR_NOTE}
          />
        </View>
      )}

      {walkNote == null && onStartAgain != null && (
        <View style={styles.belowPhone}>
          <StartAgain onPress={onStartAgain} />
        </View>
      )}
    </View>
  )
}

interface PhoneWithSwitchProps {
  hint: string | undefined
  walkNote: WalkNoteWords | null
  isFull: boolean
  hasLightSigns: boolean
  themeMode: ThemeMode | null
  onStartAgain: (() => void) | undefined
  children: ReactNode
}

function PhoneWithSwitch({
  hint,
  walkNote,
  isFull,
  hasLightSigns,
  themeMode,
  onStartAgain,
  children,
}: PhoneWithSwitchProps) {
  const [device, setDevice] = useState<PhoneKind>('iphone')

  function chooseDevice(nextDevice: string) {
    if (nextDevice == 'iphone' || nextDevice == 'android') {
      setDevice(nextDevice)
    }
  }

  return (
    <View style={styles.place}>
      <ToggleGroup
        entrance="none"
        size="sm"
        type="single"
        value={device}
        variant="outline"
        onValueChange={chooseDevice}
      >
        <ToggleGroupItem value="iphone">{en.screenIphone}</ToggleGroupItem>
        <ToggleGroupItem value="android">{en.screenAndroid}</ToggleGroupItem>
      </ToggleGroup>

      <ThemeScope themeMode={themeMode}>
        <PhoneStage
          device={device}
          hasLightSigns={hasLightSigns}
          isFull={isFull}
        >
          {children}
        </PhoneStage>
      </ThemeScope>

      {walkNote != null && <WalkNote {...walkNote} />}
      {walkNote == null && onStartAgain != null && (
        <StartAgain onPress={onStartAgain} />
      )}
      {walkNote == null && hint != null && onStartAgain == null && (
        <Text style={styles.hint}>{hint}</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  window: {
    width: '100%',
    flex: 1,
    minHeight: 0,
  },
  // Below the shadow, and without a place of its own, so the phone never moves.
  belowPhone: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    alignItems: 'center',
    marginTop: 32,
  },
  place: {
    alignItems: 'center',
    gap: 28,
  },
  hint: {
    maxWidth: 420,
    // Under the shadow of the phone.
    marginTop: 20,
    color: design.mutedForeground,
    fontSize: design.labelSize,
    lineHeight: 21,
    textAlign: 'center',
  },
})
