// How a profile header works. How it looks is in profile-header.tsx.
import { type ReactNode, useContext, useRef, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import type { ButtonStatus } from '../buttons/status-button'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useSpring } from '../hooks/use-spring'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import type { EntrancePreset } from '../motion/entrance'
import { SharedCloseMenu } from '../overlays/panel-menu'
import { PanelRow } from '../overlays/panel-row'
import {
  findNextState,
  findStatePlace,
  type ProfileHeaderState,
  readStepFill,
  readTrackEnd,
} from './profile-header-states'

export type { ProfileHeaderState }

interface ProfileHeaderWords {
  stateAt: (state: string, step: number, stepCount: number) => string
  moreActions: string
  notChanged: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    profileHeader: ProfileHeaderWords
  }
}

export const englishWords = {
  // Only heard, with a screen reader.
  stateAt(state: string, step: number, stepCount: number) {
    return `${state}, step ${step} of ${stepCount}`
  },
  moreActions: 'More actions',
  // On the screen, when the app couldn't change the state.
  notChanged: 'Not changed, please try again',
}

export interface ProfileHeaderAction {
  id: string
  label: string
  icon?: IconName
  variant?: 'default' | 'destructive'
  onPress?: () => void
}

export interface ProfileHeaderProps {
  title: string
  description?: string
  // At the end of the first line, such as a time or a price.
  detail?: string
  states?: readonly ProfileHeaderState[]
  value?: string
  defaultValue?: string
  // The card stays in its state until the app agreed.
  onValueChange?: (stateId: string) => ScreenAnswer | Promise<ScreenAnswer>
  actions?: readonly ProfileHeaderAction[]
  words?: SomeWords<ProfileHeaderWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface ProfileTrackSizes {
  stepWidth: number
  gap: number
}

interface ProfileTrackProps {
  stepCount: number
  place: number
  sizes: ProfileTrackSizes
  style: StyleProp<ViewStyle>
  stepStyle: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
}

interface ProfileStateRowProps {
  stateId: string
  isNow: boolean
  onChoose: (stateId: string) => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// The next button comes to the same place, and a double press would hit it too.
const DOUBLE_PRESS_WITHIN = 400

const NO_STATES: readonly ProfileHeaderState[] = []

export function useProfileHeader({
  states = NO_STATES,
  value,
  defaultValue,
  onValueChange,
  words: passedWords,
}: ProfileHeaderProps) {
  const words = useWords('profileHeader', englishWords, passedWords)
  const [currentState, setCurrentState] = useOwnValue(value, defaultValue)
  const [hasMoved, setHasMoved] = useState(false)
  const [hasToWait, setHasToWait] = useState(false)
  const movedAt = useRef(0)
  const { isSending, problem, send } = useScreenSend(words.notChanged)

  const place = findStatePlace(states, currentState)
  const state = states[place]
  const nextState = findNextState(states, place)
  let stateWords = ''
  let spokenWords = ''
  let nextStatus: ButtonStatus = 'idle'

  if (state != null) {
    stateWords = words.stateAt(state.label, place + 1, states.length)
  }

  if (hasMoved) {
    spokenWords = stateWords
  }

  if (problem != null) {
    spokenWords = problem.message
  }

  if (isSending && hasToWait) {
    nextStatus = 'loading'
  }

  function changeState(stateId: string) {
    async function askAppToChange() {
      const answer = onValueChange?.(stateId)

      setHasToWait(answer instanceof Promise)

      const foundProblem = await answer

      if (foundProblem == null) {
        movedAt.current = Date.now()
        setHasMoved(true)
        setCurrentState(stateId)
      }

      return foundProblem
    }

    void send(askAppToChange)
  }

  function moveOn() {
    const isDoublePress = Date.now() - movedAt.current < DOUBLE_PRESS_WITHIN

    if (nextState == null || isDoublePress) {
      return
    }

    changeState(nextState.id)
  }

  return {
    states,
    state,
    place,
    nextState,
    stateWords,
    spokenWords,
    nextStatus,
    problem,
    moreActionsWords: words.moreActions,
    changeState,
    moveOn,
  }
}

// One short line per state, filled up to where things are now.
export function ProfileTrack({
  stepCount,
  place,
  sizes,
  style,
  stepStyle,
  fillStyle,
}: ProfileTrackProps) {
  const lineEnd = useSpring(readTrackEnd(place, sizes), 'front')
  const steps = Array.from(Array.from({ length: stepCount }).keys())

  return (
    <View aria-hidden={true} style={style}>
      {steps.map(function toStep(stepPlace) {
        const width = readStepFill(lineEnd, stepPlace, sizes)

        return (
          <View key={stepPlace} style={stepStyle}>
            <View style={[fillStyle, { width }]} />
          </View>
        )
      })}
    </View>
  )
}

// A press chooses the state and closes the menu.
export function ProfileStateRow({
  stateId,
  isNow,
  onChoose,
  style,
  children,
}: ProfileStateRowProps) {
  const closeMenu = useContext(SharedCloseMenu)

  function chooseState() {
    if (isNow == false) {
      onChoose(stateId)
    }

    closeMenu?.()
  }

  return (
    <PanelRow
      isChosen={isNow}
      onPress={chooseState}
      role="menuitemradio"
      style={style}
    >
      {children}
    </PanelRow>
  )
}
