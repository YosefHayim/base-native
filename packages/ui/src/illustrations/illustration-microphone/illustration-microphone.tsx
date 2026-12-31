import type { ReactNode } from 'react'
import { G, Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { LIGHT } from '../design/light-and-shade'
import { Glow, GroundShadow, Surface } from './illustration-light'
import {
  failingGrille,
  failingTap,
  givingUpHead,
  hearingGrille,
  hearingTap,
  listeningHead,
  saggingHead,
  tappedHead,
} from './illustration-microphone-moves'
import {
  BASE,
  BASE_SIDE,
  BELT,
  HEAD,
  JOINT,
  LEFT_SCREW,
  LOWER_HALF,
  RIGHT_SCREW,
  SHADOW,
  SLATS,
  STEM,
  YOKE,
  YOKE_SHINE,
} from './illustration-microphone-outlines'
import {
  Drawing,
  type IllustrationScene,
  Moving,
  type SceneProps,
} from './illustration-stage'

const JOINT_MIDDLE = { x: 134, y: 143 }

// How it stands at rest.
const LEANS_LEFT = `rotate(-11 ${JOINT_MIDDLE.x} ${JOINT_MIDDLE.y})`

function pickMoves(isRefused: boolean) {
  if (isRefused) {
    return {
      headStory: givingUpHead,
      headAnswer: saggingHead,
      lightStory: failingGrille,
      lightAnswer: failingTap,
    }
  }

  return {
    headStory: listeningHead,
    headAnswer: tappedHead,
    lightStory: hearingGrille,
    lightAnswer: hearingTap,
  }
}

function MicrophonePicture({
  accent,
  accentInk,
  isDetailed,
  isRefused,
}: SceneProps) {
  const design = useDesign()
  const { headStory, headAnswer, lightStory, lightAnswer } =
    pickMoves(isRefused)

  return (
    <>
      <Drawing>
        <GroundShadow path={SHADOW} />
        <Surface
          color={design.border}
          direction="across"
          light={[0.05, 0.4, 0.5, 0.4, 0.1, -0.15, -0.25]}
          path={BASE_SIDE}
        />
        <Surface color={design.border} light={[0.7, 0.2]} path={BASE} />
        <Glow radiusX={22} radiusY={9} strength={0.3} x={140} y={176} />
        <Surface
          color={design.switchTrack}
          direction="across"
          light={[0.2, 0.6, 0.1, -0.3]}
          path={STEM}
        />
      </Drawing>

      <Moving answer={headAnswer} pivot={JOINT_MIDDLE} story={headStory}>
        <Leaning>
          <Yoke />
          <Head accent={accent} />

          {isDetailed && (
            <Path
              {...ROUND_BAR}
              d={SLATS}
              stroke={accentInk}
              strokeOpacity={0.26}
              strokeWidth={2}
            />
          )}
        </Leaning>

        <Moving story={lightStory}>
          <LitSlats color={accentInk} />
        </Moving>

        <Moving answer={lightAnswer}>
          <LitSlats color={accentInk} />
        </Moving>

        <Leaning>
          <Lower />
        </Leaning>
      </Moving>
    </>
  )
}

interface LeaningProps {
  children: ReactNode
}

function Leaning({ children }: LeaningProps) {
  return (
    <Drawing>
      <G transform={LEANS_LEFT}>{children}</G>
    </Drawing>
  )
}

interface LitSlatsProps {
  color: string
}

function LitSlats({ color }: LitSlatsProps) {
  return (
    <Leaning>
      <Path
        {...ROUND_BAR}
        d={SLATS}
        stroke={color}
        strokeOpacity={0.85}
        strokeWidth={2.4}
      />
    </Leaning>
  )
}

function Yoke() {
  const design = useDesign()

  return (
    <>
      <Path
        {...ROUND_BAR}
        d={YOKE}
        stroke={design.switchTrack}
        strokeWidth={9}
      />
      <Path
        {...ROUND_BAR}
        d={YOKE}
        stroke={LIGHT}
        strokeOpacity={0.25}
        strokeWidth={5}
      />
      <Path
        {...ROUND_BAR}
        d={YOKE_SHINE}
        stroke={LIGHT}
        strokeOpacity={0.7}
        strokeWidth={2}
      />
      <Surface
        color={design.border}
        direction="round"
        light={[0.8, 0.3, -0.1, -0.3]}
        path={JOINT}
      />
    </>
  )
}

interface HeadProps {
  accent: string
}

function Head({ accent }: HeadProps) {
  return (
    <Surface
      color={accent}
      direction="across"
      light={[0.12, 0.4, 0.2, 0, 0, 0.08]}
      path={HEAD}
    />
  )
}

function Lower() {
  const design = useDesign()

  return (
    <>
      <Surface
        color={design.border}
        direction="across"
        light={[0.1, 0.6, 0.55, 0.1, -0.2, -0.3]}
        path={LOWER_HALF}
      />
      <Surface
        color={design.border}
        direction="across"
        light={[0.2, 0.8, 0.6, 0.15, -0.15, -0.25]}
        path={BELT}
      />
      <Surface
        color={design.border}
        light={[0.8, 0.1, -0.2]}
        path={LEFT_SCREW}
      />
      <Surface
        color={design.border}
        light={[0.4, -0.1, -0.3]}
        path={RIGHT_SCREW}
      />
    </>
  )
}

const ROUND_BAR = { fill: 'none', strokeLinecap: 'round' } as const

// A microphone leans over to someone, hears a voice, and leans back.
export const microphoneScene: IllustrationScene = {
  roundSeconds: 9,
  storyMoves: [listeningHead, hearingGrille, givingUpHead, failingGrille],
  answerMoves: [tappedHead, hearingTap, saggingHead, failingTap],
  Picture: MicrophonePicture,
}
