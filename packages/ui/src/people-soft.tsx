import { Animated, StyleSheet } from 'react-native'
import Svg, { G } from 'react-native-svg'

import type { DrawnPersonProps, PeopleLook } from './people-look'
import { SoftPersonOnCall } from './people-soft-call'
import { showClosedEyes, useBlink } from './people-soft-motion'
import { PersonPaints, usePaints } from './people-soft-paints'
import { ClosedEyes } from './people-soft-parts'
import { readSoftPerson, type SoftPerson } from './people-soft-person'
import { leanHead, SoftPersonPicture, WHOLE_BUST } from './people-soft-picture'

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

  return (
    <>
      <SoftPersonPicture detail="most" person={softPerson} />
      {blinks && <BlinkingLids person={softPerson} />}
    </>
  )
}

function SoftPortrait({ person, blinks }: DrawnPersonProps) {
  const softPerson = readSoftPerson(person)

  return (
    <>
      <SoftPersonPicture detail="all" person={softPerson} />
      {blinks && <BlinkingLids person={softPerson} />}
    </>
  )
}

interface BlinkingLidsProps {
  person: SoftPerson
}

function BlinkingLids({ person }: BlinkingLidsProps) {
  const closedEyes = useBlink()
  const paints = usePaints()

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity: showClosedEyes(closedEyes) }]}
    >
      <Svg height="100%" viewBox={WHOLE_BUST} width="100%">
        <PersonPaints paints={paints} person={person} />
        <G transform={leanHead(person)}>
          <G x={person.turn}>
            <ClosedEyes detail="most" paints={paints} person={person} />
          </G>
        </G>
      </Svg>
    </Animated.View>
  )
}
