import { type ReactNode, useContext, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Announcement } from './announcement'
import { Button } from './button'
import {
  type CardHeaderState,
  findNextState,
  findStatePlace,
  readStepFill,
  readTrackEnd,
} from './card-header-states'
import { CrossFade } from './cross-fade'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Entrance, type EntrancePreset } from './entrance'
import { Icon, type IconName } from './icon'
import { sharedCloseMenu } from './panel-menu'
import { PanelRow } from './panel-row'
import { Text } from './text'
import { useSpring } from './use-spring'
import { useWords } from './use-words'

export type { CardHeaderState } from './card-header-states'

interface CardHeaderWords {
  stateAt: (state: string, step: number, stepCount: number) => string
  moreActions: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    cardHeader: CardHeaderWords
  }
}

export const englishWords = {
  // Only heard, with a screen reader.
  stateAt(state: string, step: number, stepCount: number) {
    return `${state}, step ${step} of ${stepCount}`
  },
  moreActions: 'More actions',
}

export interface CardHeaderAction {
  id: string
  label: string
  icon?: IconName
  variant?: 'default' | 'destructive'
  onPress?: () => void
}

interface CardHeaderProps {
  title: string
  description?: string
  // At the end of the first line, such as a time or a price.
  detail?: string
  states?: readonly CardHeaderState[]
  value?: string
  defaultValue?: string
  onValueChange?: (stateId: string) => void
  actions?: readonly CardHeaderAction[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TrackProps {
  stepCount: number
  place: number
}

interface StateRowProps {
  state: CardHeaderState
  stepPlace: number
  place: number
  onChoose: (stateId: string) => void
}

interface ActionRowsProps {
  actions: readonly CardHeaderAction[]
}

interface StateMenuProps extends ActionRowsProps {
  state: CardHeaderState
  states: readonly CardHeaderState[]
  place: number
  label: string
  onChoose: (stateId: string) => void
}

interface MoreActionsProps extends ActionRowsProps {
  label: string
}

// The state leads. It stands above the title, one press moves it on, and the
// same words open every other state and the rest of the actions.
export function CardHeader({
  title,
  description,
  detail,
  states = NO_STATES,
  value,
  defaultValue,
  onValueChange,
  actions = NO_ACTIONS,
  style,
  entrance,
}: CardHeaderProps) {
  const words = useWords('cardHeader', englishWords)
  const looks = useLooks(describeLooks)
  const [ownState, setOwnState] = useState(defaultValue)
  const [hasMoved, setHasMoved] = useState(false)

  const place = findStatePlace(states, value ?? ownState)
  const state = states[place]
  const nextState = findNextState(states, place)
  const shownDetail = detail != null && (
    <Text
      numberOfLines={1}
      style={[looks.detail, state == null && looks.detailBesideTitle]}
    >
      {detail}
    </Text>
  )
  let spokenState = ''

  if (hasMoved && state != null) {
    spokenState = words.stateAt(state.label, place + 1, states.length)
  }

  function changeState(stateId: string) {
    setHasMoved(true)
    setOwnState(stateId)
    onValueChange?.(stateId)
  }

  function moveOn() {
    if (nextState != null) {
      changeState(nextState.id)
    }
  }

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.header, style]}>
        {state != null && (
          <View style={looks.firstLine}>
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

        <View style={[looks.secondLine, state != null && looks.wrappingLine]}>
          <View style={looks.words}>
            <Text accessibilityRole="header" style={looks.title}>
              {title}
            </Text>

            {description != null && (
              <Text style={looks.description}>{description}</Text>
            )}
          </View>

          {states.length > 1 && (
            <NextStep stateId={state?.id ?? ''}>
              {nextState != null && (
                <Button
                  entrance="none"
                  label={state?.nextLabel ?? ''}
                  onPress={moveOn}
                />
              )}
            </NextStep>
          )}

          {state == null && shownDetail}

          {state == null && actions.length > 0 && (
            <MoreActions actions={actions} label={words.moreActions} />
          )}
        </View>

        <Announcement words={spokenState} />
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
  const looks = useLooks(describeLooks)

  return (
    <DropdownMenu entrance="none" style={looks.menu}>
      <DropdownMenuTrigger label={label} style={looks.state}>
        <Track place={place} stepCount={states.length} />

        <CrossFade name={state.id}>
          <Text numberOfLines={1} style={looks.stateLabel}>
            {state.label}
          </Text>
        </CrossFade>

        <Icon
          color="mutedForeground"
          height={14}
          name="chevron-down"
          width={14}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent style={looks.panel}>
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
  const looks = useLooks(describeLooks)

  return (
    <CrossFade name={stateId} style={looks.next}>
      <View style={looks.nextPlace}>{children}</View>
    </CrossFade>
  )
}

function Track({ stepCount, place }: TrackProps) {
  const looks = useLooks(describeLooks)
  const lineEnd = useSpring(readTrackEnd(place, TRACK), 'front')
  const steps = Array.from(Array.from({ length: stepCount }).keys())

  return (
    <View aria-hidden={true} style={looks.track}>
      {steps.map(function toStep(stepPlace) {
        const width = readStepFill(lineEnd, stepPlace, TRACK)

        return (
          <View key={stepPlace} style={looks.step}>
            <View style={[looks.stepFill, { width }]} />
          </View>
        )
      })}
    </View>
  )
}

function StateRow({ state, stepPlace, place, onChoose }: StateRowProps) {
  const looks = useLooks(describeLooks)
  const closeMenu = useContext(sharedCloseMenu)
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
      style={looks.stateRow}
    >
      <View
        aria-hidden={true}
        style={[looks.rowStep, stepPlace <= place && looks.rowStepReached]}
      />

      <View style={looks.rowWords}>
        <Text style={[looks.rowLabel, isNow && looks.rowLabelNow]}>
          {state.label}
        </Text>

        {state.description != null && (
          <Text style={looks.rowDescription}>{state.description}</Text>
        )}
      </View>

      <View style={looks.rowMark}>
        {isNow && <Icon height={16} name="check" width={16} />}
      </View>
    </PanelRow>
  )
}

function ActionRows({ actions }: ActionRowsProps) {
  const looks = useLooks(describeLooks)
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
      ink = design.destructive
    }

    return (
      <DropdownMenuItem key={id} onPress={onPress}>
        <View style={looks.actionMark}>
          {icon != null && (
            <Icon color={ink} height={16} name={icon} width={16} />
          )}
        </View>
        <Text style={[looks.rowLabel, { color: ink }]}>{label}</Text>
      </DropdownMenuItem>
    )
  })
}

function MoreActions({ actions, label }: MoreActionsProps) {
  const looks = useLooks(describeLooks)

  return (
    <DropdownMenu entrance="none" style={looks.menu}>
      <DropdownMenuTrigger label={label} style={looks.more}>
        <Icon height={20} name="ellipsis" width={20} />
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <ActionRows actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ignorePress() {}

const NO_STATES: readonly CardHeaderState[] = []
const NO_ACTIONS: readonly CardHeaderAction[] = []
const TRACK = { stepWidth: 11, gap: 3 }
const TRACK_THICKNESS = 4
const TOUCH_HEIGHT = 44
// With less room than this, the button moves below the title.
const WORDS_COMFORT_WIDTH = 124
const PANEL_WIDTH = 248

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
