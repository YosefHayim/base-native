import type { ComponentProps, ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg from 'react-native-svg'

import { useBlinking } from './people-blink'
import {
  PERSON_IN_PICTURE,
  type PersonFrame,
  usePersonFraming,
  writeViewBox,
} from './people-framing'
import type { CallFrame, PersonOnCallProps } from './people-look'
import {
  showClosedEyes,
  showHalfClosedEyes,
  useLiveMotion,
} from './people-soft-motion'
import {
  LipGlint,
  MOUTH_LINE,
  OpenedMouth,
  TalkingLowerLip,
  TalkingUpperLip,
} from './people-soft-mouth'
import { type PaintName, PersonPaints, usePaints } from './people-soft-paints'
import {
  AgeLines,
  Beard,
  Brows,
  ClosedEyes,
  Clothes,
  Cover,
  CoverShadow,
  EyeLids,
  EyeSockets,
  EyeWhites,
  Glasses,
  HairBehind,
  HairInFront,
  HalfClosedEyes,
  Irises,
  Neck,
  Nose,
  type PartProps,
  Skull,
} from './people-soft-parts'
import { readSoftPerson, type SoftPerson } from './people-soft-person'
import { listUsedPaints } from './people-soft-used-paints'

const FRAMES: Record<CallFrame, PersonFrame> = {
  screen: { left: 30, top: -50, width: 190, height: 383 },
  tile: { left: 47, top: 4, width: 146, height: 205 },
}

const BODY_RISE = -7

const PAINTS_OF_THE_HEAD: readonly PaintName[] = [
  'ear',
  'skin',
  'skinShade',
  'bounce',
  'glow',
  'dusk',
  'blush',
  'faceOnly',
  'stubble',
  'beard',
]

// The same drawing as the still portrait, cut into layers that move a little
// against each other. That turns the head.
export function SoftPersonOnCall({
  person: described,
  frame: frameName,
  isTalking,
}: PersonOnCallProps) {
  const person = readSoftPerson(described)
  const frame = FRAMES[frameName]
  const motion = useLiveMotion(isTalking)
  const { face, closedness, hasLids } = useBlinking()
  const { unit, placeOrigin, measureRoom } = usePersonFraming(frame)

  function moveBetween(value: Animated.Value, range: [number, number]) {
    const [lowest, highest] = range

    return value.interpolate({
      inputRange: [0, 1],
      outputRange: [lowest * unit, highest * unit],
    })
  }

  // A head turns on the neck.
  const headLook = {
    transformOrigin: placeOrigin(120, 168),
    transform: [
      { translateX: moveBetween(motion.sway, [0, 1.6]) },
      { translateY: moveBetween(motion.breath, [0.9, 0]) },
      { translateY: moveBetween(motion.nod, [0, 1.3]) },
      {
        rotate: motion.sway.interpolate({
          inputRange: [-1, 1],
          outputRange: [`${person.lean - 1.7}deg`, `${person.lean + 1.7}deg`],
        }),
      },
    ],
  }
  // Breathing out lowers the body. Raising it would show an edge under it.
  const bodyLook = {
    transform: [{ translateY: moveBetween(motion.breath, [1.5, 0]) }],
  }
  const faceLook = {
    transform: [
      { translateX: moveBetween(motion.sway, [0, 1.7]) },
      { translateY: moveBetween(motion.nod, [0, 0.8]) },
    ],
  }
  const frontHairLook = {
    transform: [{ translateX: moveBetween(motion.sway, [0, 0.5]) }],
  }
  const gazeLook = {
    transform: [{ translateX: moveBetween(motion.gaze, [0, 1.9]) }],
  }
  const mouthLook = {
    transformOrigin: placeOrigin(120, MOUTH_LINE),
    transform: [
      {
        scaleX: motion.narrowMouth.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.9],
        }),
      },
    ],
  }
  const lowerLipLook = {
    transformOrigin: placeOrigin(120, MOUTH_LINE),
    transform: [
      {
        scaleY: motion.openMouth.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 2.1],
        }),
      },
    ],
  }
  const openedMouthLook = {
    transformOrigin: placeOrigin(120, MOUTH_LINE),
    opacity: motion.openMouth.interpolate({
      inputRange: [0, 0.08, 0.16],
      outputRange: [0, 0, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scaleY: motion.openMouth.interpolate({
          inputRange: [0, 1],
          outputRange: [0.12, 1],
        }),
      },
    ],
  }
  const glintLook = {
    transform: [{ translateY: moveBetween(motion.openMouth, [0, 7.4]) }],
  }

  return (
    <View
      aria-hidden
      collapsable={false}
      ref={face}
      style={styles.whole}
      onLayout={measureRoom}
    >
      <Animated.View style={[styles.whole, headLook]}>
        <Layer
          frame={frame}
          parts={[HairBehind]}
          person={person}
          uses={['cover', 'hairBack']}
        />
      </Animated.View>

      <Animated.View style={[styles.whole, bodyLook]}>
        <Layer
          frame={{ ...frame, top: frame.top - BODY_RISE }}
          parts={[Neck, Clothes]}
          person={person}
          uses={['neck', 'neckShade', 'cloth', 'clothEdge']}
        />
      </Animated.View>

      <Animated.View style={[styles.whole, headLook]}>
        <Layer
          frame={frame}
          parts={[Skull, Beard]}
          person={person}
          uses={PAINTS_OF_THE_HEAD}
        />

        <Animated.View style={[styles.whole, faceLook]}>
          <Layer
            frame={frame}
            parts={[EyeSockets, AgeLines, EyeWhites]}
            person={person}
            uses={['dusk', 'eyeWhite']}
          />
          <Moving look={gazeLook}>
            <Layer
              frame={frame}
              parts={[Irises]}
              person={person}
              uses={['eyesOnly', 'iris']}
            />
          </Moving>
          <Layer
            frame={frame}
            parts={[EyeLids, Brows, Nose]}
            person={person}
            uses={['hairSheen', 'dusk', 'glow']}
          />

          <Moving look={mouthLook}>
            <Moving look={lowerLipLook}>
              <Layer
                frame={frame}
                parts={[TalkingLowerLip]}
                person={person}
                uses={['lowerLip']}
              />
            </Moving>
            <Moving look={openedMouthLook}>
              <Layer
                frame={frame}
                parts={[OpenedMouth]}
                person={person}
                uses={[]}
              />
            </Moving>
            <Moving look={glintLook}>
              <Layer
                frame={frame}
                parts={[LipGlint]}
                person={person}
                uses={['dusk', 'glow']}
              />
            </Moving>
            <Layer
              frame={frame}
              parts={[TalkingUpperLip]}
              person={person}
              uses={['upperLip']}
            />
          </Moving>

          {hasLids && (
            <>
              <Moving look={{ opacity: showHalfClosedEyes(closedness) }}>
                <Layer
                  frame={frame}
                  parts={[HalfClosedEyes]}
                  person={person}
                  uses={['skin']}
                />
              </Moving>
              <Moving look={{ opacity: showClosedEyes(closedness) }}>
                <Layer
                  frame={frame}
                  parts={[ClosedEyes]}
                  person={person}
                  uses={['skin']}
                />
              </Moving>
            </>
          )}
        </Animated.View>

        <Moving look={frontHairLook}>
          <Layer
            frame={frame}
            parts={[CoverShadow, HairInFront, Cover]}
            person={person}
            uses={['faceOnly', 'hair', 'hairSheen', 'cover']}
          />
        </Moving>
        <Moving look={faceLook}>
          <Layer frame={frame} parts={[Glasses]} person={person} uses={[]} />
        </Moving>
      </Animated.View>
    </View>
  )
}

interface MovingProps {
  look: ComponentProps<typeof Animated.View>['style']
  children: ReactNode
}

function Moving({ look, children }: MovingProps) {
  return <Animated.View style={[styles.whole, look]}>{children}</Animated.View>
}

interface LayerProps {
  person: SoftPerson
  frame: PersonFrame
  // From the bottom to the top.
  parts: readonly ((props: PartProps) => ReactNode)[]
  // Every paint that one of the parts may use.
  uses: readonly PaintName[]
}

function Layer({ person, frame, parts, uses }: LayerProps) {
  const paints = usePaints()
  const usedPaints = listUsedPaints(person, 'all').filter(
    function isInThisLayer(name) {
      return uses.includes(name)
    },
  )

  return (
    <Svg
      height="100%"
      preserveAspectRatio={PERSON_IN_PICTURE}
      style={styles.whole}
      viewBox={writeViewBox(frame)}
      width="100%"
    >
      <PersonPaints paints={paints} person={person} used={usedPaints} />
      {parts.map(function drawPart(Part) {
        return (
          <Part detail="all" key={Part.name} paints={paints} person={person} />
        )
      })}
    </Svg>
  )
}

const styles = StyleSheet.create({
  whole: {
    ...StyleSheet.absoluteFill,
  },
})
