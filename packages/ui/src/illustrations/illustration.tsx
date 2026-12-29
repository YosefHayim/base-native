import { type ReactNode, useMemo, useRef } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { useDesign } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { bellScene } from './illustration-bell'
import { boxScene } from './illustration-box'
import { calendarScene } from './illustration-calendar'
import { chatScene } from './illustration-chat'
import { useSceneClock } from './illustration-clock'
import { cloudScene } from './illustration-cloud'
import { creditCardScene } from './illustration-credit-card'
import { documentsScene } from './illustration-documents'
import { doneScene } from './illustration-done'
import { inboxScene } from './illustration-inbox'
import { lockScene } from './illustration-lock'
import { mapScene } from './illustration-map'
import { useIsOnScreen } from './illustration-on-screen'
import { IllustrationPlate, PLATE_ROUND_SECONDS } from './illustration-plate'
import {
  type IllustrationSize,
  readIllustrationDesign,
} from './illustration-registry'
import { searchScene } from './illustration-search'
import { type IllustrationScene, StageProvider } from './illustration-stage'

export type IllustrationSubject =
  | 'bell'
  | 'box'
  | 'calendar'
  | 'chat'
  | 'cloud'
  | 'credit-card'
  | 'documents'
  | 'done'
  | 'inbox'
  | 'lock'
  | 'map'
  | 'search'

export type IllustrationStatus = 'empty' | 'error'

export {
  type IllustrationDesign,
  type IllustrationSize,
  readIllustrationDesign,
} from './illustration-registry'
export type { IllustrationScene } from './illustration-stage'

export const illustrationScenes: Record<
  IllustrationSubject,
  IllustrationScene
> = {
  bell: bellScene,
  box: boxScene,
  calendar: calendarScene,
  chat: chatScene,
  cloud: cloudScene,
  'credit-card': creditCardScene,
  documents: documentsScene,
  done: doneScene,
  inbox: inboxScene,
  lock: lockScene,
  map: mapScene,
  search: searchScene,
}

export interface IllustrationProps {
  // One of the names above, or a scene of its own file. Only the names travel
  // with this file.
  subject: IllustrationSubject | IllustrationScene
  size?: IllustrationSize
  status?: IllustrationStatus
  children?: ReactNode
  label?: string | null
  animated?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface IllustrationIconProps {
  subject: IllustrationSubject | IllustrationScene
  size?: IllustrationSize
  status?: IllustrationStatus
}

export function Illustration({
  subject,
  size = 'md',
  status = 'empty',
  children,
  label = null,
  animated = true,
  style,
  entrance,
}: IllustrationProps) {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const sceneFrame = useRef<ViewInstance>(null)
  const isOnScreen = useIsOnScreen(sceneFrame)
  const { canvas, height, isDetailed } = readIllustrationDesign(size)
  const { Picture, roundSeconds } = pickScene(subject)
  const hasOwnContent = children != null
  const shownRoundSeconds = pickRoundSeconds(hasOwnContent, roundSeconds)

  const { story, answer, playAnswer } = useSceneClock({
    isMoving: animated && isMotionReduced == false,
    isOnScreen,
    roundSeconds: shownRoundSeconds,
  })

  const stage = useMemo(
    function describeStage() {
      return { width: canvas, roundSeconds: shownRoundSeconds, story, answer }
    },
    [answer, canvas, shownRoundSeconds, story],
  )

  const scene = {
    ...pickAccent(status, design),
    isRefused: status == 'error',
    isDetailed,
  }

  // It only looks at the touch and lets it go on, so a button or a list around
  // the picture still gets it.
  function answerTouch() {
    playAnswer()

    return false
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View
        {...describeForReaders(label, hasOwnContent)}
        ref={sceneFrame}
        style={{ width: canvas, height }}
        onStartShouldSetResponder={answerTouch}
      >
        <StageProvider value={stage}>
          {hasOwnContent && (
            <IllustrationPlate
              accent={scene.accent}
              isRefused={scene.isRefused}
            >
              {children}
            </IllustrationPlate>
          )}

          {hasOwnContent == false && <Picture {...scene} />}
        </StageProvider>
      </View>
    </Entrance>
  )
}

// The same scene, small and still, to put in a place of your own.
export function IllustrationIcon({
  subject,
  size = 'md',
  status = 'empty',
}: IllustrationIconProps) {
  const design = useDesign()
  const { mark } = readIllustrationDesign(size)
  const { Picture, roundSeconds } = pickScene(subject)
  const { story, answer } = useSceneClock({
    isMoving: false,
    isOnScreen: true,
    roundSeconds,
  })

  const stage = useMemo(
    function describeStage() {
      return { width: mark, roundSeconds, story, answer }
    },
    [answer, mark, roundSeconds, story],
  )

  return (
    <View aria-hidden style={{ width: mark, height: mark * 0.8 }}>
      <StageProvider value={stage}>
        <Picture
          {...pickAccent(status, design)}
          isDetailed={false}
          isRefused={status == 'error'}
        />
      </StageProvider>
    </View>
  )
}

function pickScene(subject: IllustrationSubject | IllustrationScene) {
  if (typeof subject == 'string') {
    return illustrationScenes[subject]
  }

  return subject
}

function pickAccent(status: IllustrationStatus, design: Design) {
  if (status == 'error') {
    return {
      accent: design.destructive,
      accentInk: design.destructiveForeground,
    }
  }

  return { accent: design.primary, accentInk: design.primaryForeground }
}

function pickRoundSeconds(hasOwnContent: boolean, sceneSeconds: number) {
  if (hasOwnContent) {
    return PLATE_ROUND_SECONDS
  }

  return sceneSeconds
}

// Without a name the picture says nothing, but own content still does.
function describeForReaders(label: string | null, hasOwnContent: boolean) {
  if (label != null) {
    return {
      accessible: true,
      accessibilityLabel: label,
      accessibilityRole: 'image' as const,
    }
  }

  return { 'aria-hidden': hasOwnContent == false }
}

const looks = StyleSheet.create({
  frame: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
