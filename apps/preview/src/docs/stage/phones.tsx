import { type ReactNode, useCallback, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import en from '@/en.json'

import { docsColors, readStageColor } from '../docs-colors'
import { type PhoneKind, PhoneStage } from '../phone-stage'
import type { Playground } from '../playground-section/playground'
import { type Segment, Segments } from '../segments'
import { AndroidPhoneSign, BothPhonesSign, IphoneSign } from '../website-signs'
import { DeviceWindow } from './device-window'
import { FittedPiece } from './fitted-piece'
import { GlidingPhone } from './gliding-phone'
import {
  type PhoneChoice,
  savePhoneChoice,
  usePhoneChoice,
} from './phone-choice'
import { placePhones } from './phone-places'
import { ShownPiece } from './shown-piece'
import {
  ScreenGroundContext,
  type StageRoom,
  type StageState,
} from './stage-state'

interface PhonesProps {
  title: string
  showcase: ReactNode
  playground: Playground | null
  stageState: StageState
  room: StageRoom
  // How far the title and the command box reach down beside the phones.
  wordsBesideHeight: number
}

const phoneSegments: Segment<PhoneChoice>[] = [
  { name: 'iphone', label: en.stageIphone, sign: <IphoneSign /> },
  { name: 'android', label: en.stageAndroid, sign: <AndroidPhoneSign /> },
  { name: 'both', label: en.stageBothPhones, sign: <BothPhonesSign /> },
]

const phoneKinds: PhoneKind[] = ['iphone', 'android']

const SWITCH_HEIGHT = 50
const GAP_BELOW_SWITCH = 14
const HINT_HEIGHT = 40
const GAP_ABOVE_HINT = 32
const ROOM_FOR_SHADOW = 16
// How far the shadow of a phone can be seen below it.
const SHADOW_HEIGHT = 80
const SPACE_BETWEEN_SLOTS = 8

// The iPhone, the Android phone or both, each with an app of its own. The switch
// and the hint stay where they are, and every phone stands on the same ground.
export function Phones({
  title,
  showcase,
  playground,
  stageState,
  room,
  wordsBesideHeight,
}: PhonesProps) {
  const [hints, setHints] = useState<HintOfPhone>({})
  const [chosenAt, setChosenAt] = useState(0)
  const choice = usePhoneChoice()
  const hint = pickHint(hints, choice)

  const tellHint = useCallback(function tellHint(
    device: PhoneKind,
    nextHint: string | undefined,
  ) {
    setHints(function keepOtherPhone(current) {
      return { ...current, [device]: nextHint }
    })
  }, [])

  const phonesTop = SWITCH_HEIGHT + GAP_BELOW_SWITCH
  let phonesHeight = room.height - phonesTop - ROOM_FOR_SHADOW

  if (hint != null) {
    phonesHeight = room.height - phonesTop - HINT_HEIGHT - GAP_ABOVE_HINT
  }

  const { phoneWidth, phoneHeight, rowWidth, places } = placePhones({
    choice,
    room: { width: room.width, height: phonesHeight },
    wordsHeight: Math.max(0, wordsBesideHeight - phonesTop),
  })

  const isSliding = rowWidth > room.width
  let slotWidth = room.width

  if (choice == 'both') {
    slotWidth = readDistance(places.iphone.middle, places.android.middle)
  }

  function choosePhones(nextChoice: PhoneChoice) {
    setChosenAt(Date.now())
    savePhoneChoice(nextChoice)
  }

  function showPhone(kind: PhoneKind) {
    return (
      <GlidingPhone
        key={kind}
        chosenAt={chosenAt}
        phoneWidth={phoneWidth}
        place={places[kind]}
        slotWidth={slotWidth}
      >
        {playground?.isScreen == true && (
          <ScreenGroundContext
            value={{
              kind: 'phone',
              device: kind,
              phoneWidth,
              slotWidth,
              onHint: tellHint,
            }}
          >
            {/* Some screens bring a switch of their own above the phone. */}
            <FittedPiece
              leastTimes={0.7}
              mostTimes={1}
              room={{ width: slotWidth, height: phoneHeight }}
            >
              <ShownPiece
                playground={playground}
                showcase={showcase}
                stageState={stageState}
              />
            </FittedPiece>
          </ScreenGroundContext>
        )}

        {playground?.isScreen != true && (
          <PhoneStage device={kind} width={phoneWidth}>
            <DeviceWindow
              playground={playground}
              showcase={showcase}
              stageState={stageState}
              title={`${title}, ${phoneNames[kind]}`}
            />
          </PhoneStage>
        )}
      </GlidingPhone>
    )
  }

  return (
    <View style={[looks.phones, room]}>
      <View id="stage-phone-switch" style={looks.switch}>
        <Segments
          chosen={choice}
          isRadioGroup={true}
          label={en.stagePhones}
          segments={phoneSegments}
          onChoose={choosePhones}
        />
      </View>

      <View
        id="stage-phones"
        style={[
          looks.row,
          {
            width: room.width,
            height: phonesHeight + SHADOW_HEIGHT,
            marginBottom: -SHADOW_HEIGHT,
          },
          isSliding && looks.slidingRow,
        ]}
      >
        <View style={{ width: rowWidth, height: phonesHeight }}>
          {phoneKinds.map(showPhone)}
        </View>
      </View>

      {hint != null && (
        <Text numberOfLines={2} style={looks.hint}>
          {hint}
        </Text>
      )}
    </View>
  )
}

const phoneNames = { iphone: en.stageIphone, android: en.stageAndroid }

type HintOfPhone = Partial<Record<PhoneKind, string | undefined>>

// An empty hint keeps its place: that phone says something of its own there.
function pickHint(hints: HintOfPhone, choice: PhoneChoice) {
  if (choice != 'both') {
    return hints[choice]
  }

  if (hints.iphone == '' || hints.android == '') {
    return ''
  }

  return hints.iphone ?? hints.android
}

function readDistance(iphoneMiddle: number, androidMiddle: number) {
  return androidMiddle - iphoneMiddle - SPACE_BETWEEN_SLOTS
}

const looks = StyleSheet.create({
  phones: {
    alignItems: 'center',
  },
  // The same surface as the bar at the front of the stage.
  switch: {
    zIndex: 1,
    height: SWITCH_HEIGHT,
    justifyContent: 'center',
    marginBottom: GAP_BELOW_SWITCH,
    padding: 4,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: readStageColor('seeThroughSurface'),
    boxShadow: `0px 20px 40px -24px ${readStageColor('stageShade')}`,
  },
  row: {
    pointerEvents: 'box-none',
  },
  slidingRow: {
    overflow: 'scroll',
  },
  // The button of a phone below it stands in the same place.
  hint: {
    pointerEvents: 'none',
    height: HINT_HEIGHT,
    maxWidth: 420,
    marginTop: GAP_ABOVE_HINT,
    color: readStageColor('stageWords'),
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
})
