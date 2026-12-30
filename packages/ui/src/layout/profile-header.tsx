import { type ReactNode, useContext, useRef, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { type ButtonStatus, StatusButton } from '../buttons/status-button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useSpring } from '../hooks/use-spring'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { CheckIcon } from '../icons/single/check-glyph'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { EllipsisIcon } from '../icons/single/ellipsis-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../overlays/dropdown-menu'
import { SharedCloseMenu } from '../overlays/panel-menu'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import {
  findNextState,
  findStatePlace,
  type ProfileHeaderState,
  readStepFill,
  readTrackEnd,
} from './profile-header-states'

export type { ProfileHeaderState } from './profile-header-states'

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

interface ProfileHeaderProps {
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

interface TrackProps {
  stepCount: number
  place: number
}

interface StateRowProps {
  state: ProfileHeaderState
  stepPlace: number
  place: number
  onChoose: (stateId: string) => void
}

interface ActionRowsProps {
  actions: readonly ProfileHeaderAction[]
}

interface StateMenuProps extends ActionRowsProps {
  state: ProfileHeaderState
  states: readonly ProfileHeaderState[]
  place: number
  label: string
  onChoose: (stateId: string) => void
}

interface MoreActionsProps extends ActionRowsProps {
  label: string
}

// The state leads. It stands above the title, one press moves it on, and the
// same words open every other state and the rest of the actions.
export function ProfileHeader({
  title,
  description,
  detail,
  states = NO_STATES,
  value,
  defaultValue,
  onValueChange,
  actions = NO_ACTIONS,
  words: passedWords,
  style,
  entrance,
}: ProfileHeaderProps) {
  const words = useWords('profileHeader', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const [currentState, setCurrentState] = useOwnValue(value, defaultValue)
  const [hasMoved, setHasMoved] = useState(false)
  const [hasToWait, setHasToWait] = useState(false)
  const movedAt = useRef(0)
  const { isSending, problem, send } = useScreenSend(words.notChanged)

  const place = findStatePlace(states, currentState)
  const state = states[place]
  const nextState = findNextState(states, place)
  const shownDetail = detail != null && (
    <Text
      numberOfLines={1}
      style={[styles.detail, state == null && styles.detailBesideTitle]}
    >
      {detail}
    </Text>
  )
  let spokenWords = ''
  let nextStatus: ButtonStatus = 'idle'

  if (hasMoved && state != null) {
    spokenWords = words.stateAt(state.label, place + 1, states.length)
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

  // The next button comes to the same place, and a double press would hit it too.
  function moveOn() {
    const isDoublePress = Date.now() - movedAt.current < DOUBLE_PRESS_WITHIN

    if (nextState == null || isDoublePress) {
      return
    }

    changeState(nextState.id)
  }

  return (
    <Entrance preset={entrance} style={styles.fill}>
      <View style={[styles.header, style]}>
        {state != null && (
          <View style={styles.firstLine}>
            <StateMenu
              actions={actions}
              label={words.stateAt(state.label, place + 1, states.length)}
              onChoose={changeState}
              place={place}
              state={state}
              states={states}
            />

            {shownDetail}
          </View>
        )}

        <View style={[styles.secondLine, state != null && styles.wrappingLine]}>
          <View style={styles.words}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>

            {description != null && (
              <Text style={styles.description}>{description}</Text>
            )}
          </View>

          {states.length > 1 && (
            <NextStep stateId={state?.id ?? ''}>
              {nextState != null && (
                <StatusButton
                  entrance="none"
                  label={state?.nextLabel ?? ''}
                  onPress={moveOn}
                  status={nextStatus}
                />
              )}
            </NextStep>
          )}

          {state == null && shownDetail}

          {state == null && actions.length > 0 && (
            <MoreActions actions={actions} label={words.moreActions} />
          )}
        </View>

        {problem != null && (
          <Text style={styles.problem}>{problem.message}</Text>
        )}

        <Announcement words={spokenWords} />
      </View>
    </Entrance>
  )
}

function StateMenu({
  state,
  states,
  place,
  label,
  actions,
  onChoose,
}: StateMenuProps) {
  const styles = useStyles(createStyles)

  return (
    <DropdownMenu entrance="none" style={styles.menu}>
      <DropdownMenuTrigger label={label} style={styles.state}>
        <Track place={place} stepCount={states.length} />

        <CrossFade name={state.id}>
          <Text numberOfLines={1} style={styles.stateLabel}>
            {state.label}
          </Text>
        </CrossFade>

        <ChevronDownIcon color="mutedForeground" height={14} width={14} />
      </DropdownMenuTrigger>

      <DropdownMenuContent style={styles.panel}>
        {states.map(function toRow(otherState, stepPlace) {
          return (
            <StateRow
              key={otherState.id}
              onChoose={onChoose}
              place={place}
              state={otherState}
              stepPlace={stepPlace}
            />
          )
        })}

        {actions.length > 0 && <DropdownMenuSeparator />}

        <ActionRows actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NextStep({
  stateId,
  children,
}: {
  stateId: string
  children: ReactNode
}) {
  const styles = useStyles(createStyles)

  return (
    <CrossFade name={stateId} style={styles.next}>
      <View style={styles.nextPlace}>{children}</View>
    </CrossFade>
  )
}

function Track({ stepCount, place }: TrackProps) {
  const styles = useStyles(createStyles)
  const lineEnd = useSpring(readTrackEnd(place, TRACK), 'front')
  const steps = Array.from(Array.from({ length: stepCount }).keys())

  return (
    <View aria-hidden={true} style={styles.track}>
      {steps.map(function toStep(stepPlace) {
        const width = readStepFill(lineEnd, stepPlace, TRACK)

        return (
          <View key={stepPlace} style={styles.step}>
            <View style={[styles.stepFill, { width }]} />
          </View>
        )
      })}
    </View>
  )
}

function StateRow({ state, stepPlace, place, onChoose }: StateRowProps) {
  const styles = useStyles(createStyles)
  const closeMenu = useContext(SharedCloseMenu)
  const isNow = stepPlace == place

  function chooseState() {
    if (isNow == false) {
      onChoose(state.id)
    }

    closeMenu?.()
  }

  return (
    <PanelRow
      isChosen={isNow}
      onPress={chooseState}
      role="menuitemradio"
      style={styles.stateRow}
    >
      <View
        aria-hidden={true}
        style={[styles.rowStep, stepPlace <= place && styles.rowStepReached]}
      />

      <View style={styles.rowWords}>
        <Text style={[styles.rowLabel, isNow && styles.rowLabelNow]}>
          {state.label}
        </Text>

        {state.description != null && (
          <Text style={styles.rowDescription}>{state.description}</Text>
        )}
      </View>

      <View style={styles.rowMark}>
        {isNow && <CheckIcon height={16} width={16} />}
      </View>
    </PanelRow>
  )
}

function ActionRows({ actions }: ActionRowsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return actions.map(function toRow(action) {
    const {
      id,
      label,
      icon,
      variant = 'default',
      onPress = ignorePress,
    } = action
    let ink = design.foreground

    if (variant == 'destructive') {
      ink = design.destructiveInk
    }

    return (
      <DropdownMenuItem key={id} onPress={onPress}>
        <View style={styles.actionMark}>
          {icon != null && (
            <Icon color={ink} height={16} name={icon} width={16} />
          )}
        </View>
        <Text style={[styles.rowLabel, { color: ink }]}>{label}</Text>
      </DropdownMenuItem>
    )
  })
}

function MoreActions({ actions, label }: MoreActionsProps) {
  const styles = useStyles(createStyles)

  return (
    <DropdownMenu entrance="none" style={styles.menu}>
      <DropdownMenuTrigger label={label} style={styles.more}>
        <EllipsisIcon height={20} width={20} />
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <ActionRows actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ignorePress() {}

const NO_STATES: readonly ProfileHeaderState[] = []
const NO_ACTIONS: readonly ProfileHeaderAction[] = []
const TRACK = { stepWidth: 11, gap: 3 }
const TRACK_THICKNESS = 4
const TOUCH_HEIGHT = 44
const DOUBLE_PRESS_WITHIN = 400
// With less room than this, the button moves below the title.
const WORDS_COMFORT_WIDTH = 124
const PANEL_WIDTH = 248

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      width: '100%',
    },
    header: {
      width: '100%',
      gap: design.captionGap,
    },
    firstLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
      // The line is as high as a finger needs, and looks as high as its words.
      marginTop: -12,
      marginBottom: -8,
    },
    menu: {
      flexShrink: 1,
    },
    state: {
      minHeight: TOUCH_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    stateLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize + 6,
    },
    track: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: TRACK.gap,
    },
    step: {
      width: TRACK.stepWidth,
      height: TRACK_THICKNESS,
      overflow: 'hidden',
      borderRadius: TRACK_THICKNESS / 2,
      backgroundColor: design.switchTrack,
    },
    stepFill: {
      height: TRACK_THICKNESS,
      backgroundColor: design.primary,
    },
    detail: {
      flexShrink: 1,
      marginStart: 'auto',
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: design.labelSize + 6,
    },
    // A price stays whole. The title can take a second line instead.
    detailBesideTitle: {
      flexShrink: 0,
      maxWidth: '60%',
    },
    secondLine: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: design.dialogGap,
      rowGap: design.actionGap,
    },
    // A button needs room. A price or three dots always fit beside the title.
    wrappingLine: {
      flexWrap: 'wrap',
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: WORDS_COMFORT_WIDTH,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: design.titleSize + 6,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    next: {
      flexShrink: 1,
    },
    nextPlace: {
      alignItems: 'flex-end',
    },
    panel: {
      width: PANEL_WIDTH,
    },
    stateRow: {
      alignItems: 'stretch',
      gap: 10,
      paddingVertical: design.actionGap,
    },
    rowStep: {
      width: TRACK_THICKNESS,
      borderRadius: TRACK_THICKNESS / 2,
      backgroundColor: design.switchTrack,
    },
    rowStepReached: {
      backgroundColor: design.primary,
    },
    rowWords: {
      flex: 1,
      justifyContent: 'center',
      gap: 1,
    },
    rowLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    rowLabelNow: {
      fontWeight: '600',
    },
    rowDescription: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    rowMark: {
      width: 16,
      justifyContent: 'center',
    },
    actionMark: {
      width: 16,
      marginEnd: 2,
    },
    more: {
      width: TOUCH_HEIGHT,
      minHeight: TOUCH_HEIGHT,
      alignItems: 'flex-end',
    },
  })

  return styles
}

prepareStyles(createStyles)
