import { type ReactNode, useCallback, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Playground } from '@/docs/playground-section/playground'
import {
  AndroidPhoneSign,
  BothPhonesSign,
  IphoneSign,
} from '@/docs/shell/website-signs'
import { type PhoneKind, PhoneStage } from '@/docs/stages/phone-stage'
import { docsColors, readStageColor } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { type Segment, Segments } from '../segments'
import { DeviceWindow } from './device-window'
import { FittedPiece } from './fitted-piece'
import { GlidingPhone } from './gliding-phone'
import { type PhoneChoice, readPhoneChoice } from './phone-choice'
import { pickPhonesThatFit, placePhones } from './phone-places'
import { ShownPiece } from './shown-piece'
import { LEAST_TIMES_ON_PHONE, phoneRoom } from './stage-sizes'
import {
  ScreenGroundContext,
  type StageRoom,
  type StageState,
} from './stage-state'
import { useWasBuiltAhead } from './use-was-built-ahead'

interface PhonesProps {
  title: string
  showcase: ReactNode
  playground: Playground | null
  stageState: StageState
  room: StageRoom
  isRoomKnown: boolean
  // How far the title and the command box reach down beside the phones.
  wordsBesideHeight: number
  // Null until somebody chooses.
  chosenPhones: PhoneChoice | null
  onChoose: (phones: PhoneChoice) => void
}

const phoneSegments: Segment<PhoneChoice>[] = [
  { name: 'iphone', label: en.stageIphone, sign: <IphoneSign /> },
  { name: 'android', label: en.stageAndroid, sign: <AndroidPhoneSign /> },
  { name: 'both', label: en.stageBothPhones, sign: <BothPhonesSign /> },
]

const phoneKinds: PhoneKind[] = ['iphone', 'android']

// How far the shadow of a phone can be seen below it.
const SHADOW_HEIGHT = 80

// The iPhone, the Android phone or both, each with an app of its own. The switch
// and the hint stay where they are, and every phone stands on the same ground.
export function Phones({
  title,
  showcase,
  playground,
  stageState,
  room,
  isRoomKnown,
  wordsBesideHeight,
  chosenPhones,
  onChoose,
}: PhonesProps) {
  const wasBuiltAhead = useWasBuiltAhead()
  const [hints, setHints] = useState<HintOfPhone>({})
  const [chosenAt, setChosenAt] = useState(0)

  const tellHint = useCallback(function tellHint(
    device: PhoneKind,
    nextHint: string | undefined,
  ) {
    setHints(function keepOtherPhone(current) {
      return { ...current, [device]: nextHint }
    })
  }, [])

  const isWaiting = wasBuiltAhead && isRoomKnown == false
  let choice = chosenPhones ?? pickPhonesThatFit(room.width)

  // The saved choice arrives one drawing later than the size of the room.
  if (chosenPhones == null && isRoomKnown) {
    choice = readPhoneChoice() ?? choice
  }

  const hint = pickHint(hints, choice)
  const { phonesTop, shadowHeight } = phoneRoom
  let phonesHeight = room.height - phonesTop - shadowHeight

  // EarlyFit has counted with the drawing of the built page, without a hint.
  if (hint != null && isWaiting == false) {
    phonesHeight = room.height - phoneRoom.heightAroundPhones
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
    onChoose(nextChoice)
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
              isRoomKnown={isWaiting == false}
              leastTimes={LEAST_TIMES_ON_PHONE}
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
          <View dir={stageState.direction}>
            <PhoneStage device={kind} width={phoneWidth}>
              <DeviceWindow
                playground={playground}
                showcase={showcase}
                stageState={stageState}
                title={`${title}, ${phoneNames[kind]}`}
              />
            </PhoneStage>
          </View>
        )}
      </GlidingPhone>
    )
  }

  return (
    <View style={[looks.phones, room]}>
      <View id="stage-phone-switch" style={looks.switch}>
        <Segments
          chosen={choice}
          hasLabels={true}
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
        {...(isWaiting && { testID: 'waiting-phones' })}
      >
        <View style={{ width: rowWidth, height: phonesHeight }}>
          {phoneKinds.map(showPhone)}
        </View>
      </View>

      {hint != null && isWaiting == false && (
        <Text id="stage-phone-hint" numberOfLines={2} style={looks.hint}>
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
  return androidMiddle - iphoneMiddle - phoneRoom.betweenSlots
}

const looks = StyleSheet.create({
  phones: {
    alignItems: 'center',
  },
  // The same surface as the bar at the front of the stage.
  switch: {
    zIndex: 1,
    height: phoneRoom.switchHeight,
    justifyContent: 'center',
    marginBottom: phoneRoom.gapBelowSwitch,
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
    height: phoneRoom.hintHeight,
    maxWidth: 420,
    marginTop: phoneRoom.gapAboveHint,
    color: readStageColor('stageWords'),
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
})
