import { Animated, StyleSheet, View } from 'react-native'
import Svg, { G } from 'react-native-svg'

import { useBlinking } from './people-blink'
import type { DrawnPersonProps, PeopleLook } from './people-look'
import { SoftPersonOnCall } from './people-soft-call'
import { showClosedEyes } from './people-soft-motion'
import { PersonPaints, usePaints } from './people-soft-paints'
import { ClosedEyes } from './people-soft-parts'
import { readSoftPerson } from './people-soft-person'
import {
  leanHead,
  SoftPersonPicture,
  type SoftPersonPictureProps,
  WHOLE_BUST,
} from './people-soft-picture'

// Soft light: heads with volume, all lit by one window on the left.
export const softPeople: PeopleLook = {
  name: 'soft',
  SmallAvatar: SoftSmallAvatar,
  Avatar: SoftAvatar,
  Portrait: SoftPortrait,
  OnCall: SoftPersonOnCall,
}

// Nobody sees a blink on 24 points, so a long list saves the work.
function SoftSmallAvatar({ person }: DrawnPersonProps) {
  return <SoftPersonPicture detail="few" person={readSoftPerson(person)} />
}

function SoftAvatar({ person, blinks }: DrawnPersonProps) {
  const softPerson = readSoftPerson(person)

  if (blinks) {
    return <BlinkingPicture detail="most" person={softPerson} />
  }

  return <SoftPersonPicture detail="most" person={softPerson} />
}

function SoftPortrait({ person, blinks }: DrawnPersonProps) {
  const softPerson = readSoftPerson(person)

  if (blinks) {
    return <BlinkingPicture detail="all" person={softPerson} />
  }

  return <SoftPersonPicture detail="all" person={softPerson} />
}

function BlinkingPicture({ person, detail }: SoftPersonPictureProps) {
  const { face, closedness, hasLids } = useBlinking()
  const paints = usePaints()

  return (
    <View collapsable={false} ref={face} style={StyleSheet.absoluteFill}>
      <SoftPersonPicture detail={detail} person={person} />
      {hasLids && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { opacity: showClosedEyes(closedness) },
          ]}
        >
          <Svg height="100%" viewBox={WHOLE_BUST} width="100%">
            <PersonPaints paints={paints} person={person} used={['skin']} />
            <G transform={leanHead(person)}>
              <G x={person.turn}>
                <ClosedEyes detail="most" paints={paints} person={person} />
              </G>
            </G>
          </Svg>
        </Animated.View>
      )}
    </View>
  )
}
