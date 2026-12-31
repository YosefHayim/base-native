import { StyleSheet, View } from 'react-native'

import { StatusButton } from '../../buttons/status-button/status-button'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { Icon } from '../../icons/icon/icon'
import { CheckIcon } from '../../icons/single/check-glyph'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { EllipsisIcon } from '../../icons/single/ellipsis-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance } from '../../motion/entrance/entrance'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../overlays/dropdown-menu/dropdown-menu'
import { Text } from '../../words-and-labels/text/text'
import {
  type ProfileHeaderAction,
  type ProfileHeaderProps,
  type ProfileHeaderState,
  ProfileStateRow,
  ProfileTrack,
  useProfileHeader,
} from './parts'

export type {
  ProfileHeaderAction,
  ProfileHeaderState,
} from './parts'
export { englishWords } from './words'

// The state leads. It stands above the title, one press moves it on, and the
// same words open every other state and the rest of the actions.
export function ProfileHeader(settings: ProfileHeaderProps) {
  const {
    title,
    description,
    detail,
    actions = NO_ACTIONS,
    style,
    entrance,
  } = settings
  const styles = useStyles(createStyles)
  const header = useProfileHeader(settings)
  const { state, states } = header

  const shownDetail = detail != null && (
    <Text
      numberOfLines={1}
      style={[styles.detail, state == null && styles.detailBesideTitle]}
    >
      {detail}
    </Text>
  )

  return (
    <Entrance preset={entrance} style={styles.fill}>
      <View style={[styles.header, style]}>
        {state != null && (
          <View style={styles.firstLine}>
            <StateMenu
              actions={actions}
              label={header.stateWords}
              onChoose={header.changeState}
              place={header.place}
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
            <CrossFade name={state?.id ?? ''} style={styles.next}>
              <View style={styles.nextPlace}>
                {header.nextState != null && (
                  <StatusButton
                    entrance="none"
                    label={state?.nextLabel ?? ''}
                    onPress={header.moveOn}
                    status={header.nextStatus}
                  />
                )}
              </View>
            </CrossFade>
          )}

          {state == null && shownDetail}

          {state == null && actions.length > 0 && (
            <MoreActions actions={actions} label={header.moreActionsWords} />
          )}
        </View>

        {header.problem != null && (
          <Text style={styles.problem}>{header.problem.message}</Text>
        )}

        <Announcement words={header.spokenWords} />
      </View>
    </Entrance>
  )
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

// The words of the state, and the menu they open.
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
        <ProfileTrack
          place={place}
          stepCount={states.length}
          sizes={TRACK}
          style={styles.track}
          stepStyle={styles.step}
          fillStyle={styles.stepFill}
        />

        <CrossFade name={state.id}>
          <Text numberOfLines={1} style={styles.stateLabel}>
            {state.label}
          </Text>
        </CrossFade>

        <ChevronDownIcon color="mutedForeground" height={14} width={14} />
      </DropdownMenuTrigger>

      <DropdownMenuContent style={styles.panel}>
        {states.map(function toRow(otherState, stepPlace) {
          const isNow = stepPlace == place

          return (
            <ProfileStateRow
              key={otherState.id}
              stateId={otherState.id}
              isNow={isNow}
              onChoose={onChoose}
              style={styles.stateRow}
            >
              <View
                aria-hidden={true}
                style={[
                  styles.rowStep,
                  stepPlace <= place && styles.rowStepReached,
                ]}
              />

              <View style={styles.rowWords}>
                <Text style={[styles.rowLabel, isNow && styles.rowLabelNow]}>
                  {otherState.label}
                </Text>

                {otherState.description != null && (
                  <Text style={styles.rowDescription}>
                    {otherState.description}
                  </Text>
                )}
              </View>

              <View style={styles.rowMark}>
                {isNow && <CheckIcon height={16} width={16} />}
              </View>
            </ProfileStateRow>
          )
        })}

        {actions.length > 0 && <DropdownMenuSeparator />}

        <ActionRows actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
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

// Three dots, for a header without states.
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

const NO_ACTIONS: readonly ProfileHeaderAction[] = []
const TRACK = { stepWidth: 11, gap: 3 }
const TRACK_THICKNESS = 4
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
      minHeight: TOUCH_SIDE,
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
      width: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'flex-end',
    },
  })

  return styles
}

prepareStyles(createStyles)
