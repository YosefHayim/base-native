import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import { defaultPeople } from './people-default'
import type { DrawnPerson } from './people-description'
import { describePerson } from './people-from-name'
import type { CallFrame, PeopleLook } from './people-look'

export type { DrawnPerson } from './people-description'
export { describePerson } from './people-from-name'
export type { PeopleLook } from './people-look'

interface PersonDrawingProps {
  name: string
  // What you know about them. The rest comes from the name.
  person?: Partial<DrawnPerson> | undefined
  // How wide it is on the screen, in points. It decides how much is drawn.
  size: number
  blinks?: boolean
  // Another look than the rest of the app.
  people?: PeopleLook | undefined
  style?: StyleProp<ViewStyle>
}

const LARGEST_SMALL_AVATAR = 28
const SMALLEST_WHO_BLINKS = 48
const LARGEST_AVATAR = 120
const WIDEST_TILE = 200

// A person without a photo. It fills the room it gets and is only decoration:
// whoever shows it says the name.
export function PersonDrawing({
  name,
  person,
  size,
  blinks = false,
  people,
  style,
}: PersonDrawingProps) {
  const look = usePeopleLook(people)
  const described = describePerson(name, person)
  let Drawing = look.Portrait

  if (size <= LARGEST_AVATAR) {
    Drawing = look.Avatar
  }

  if (size <= LARGEST_SMALL_AVATAR) {
    Drawing = look.SmallAvatar
  }

  // Nobody sees a small face blink, so a long list saves the work.
  const isBlinking = blinks && size >= SMALLEST_WHO_BLINKS

  return (
    <View aria-hidden pointerEvents="none" style={[styles.whole, style]}>
      <Drawing blinks={isBlinking} person={described} />
    </View>
  )
}

interface PersonOnCallProps {
  name: string
  person?: Partial<DrawnPerson> | undefined
  talking?: boolean
  // A tile is the small picture of yourself. Follows the width when left out.
  frame?: CallFrame
  // The room behind them.
  room?: ReactNode
  people?: PeopleLook | undefined
  style?: StyleProp<ViewStyle>
}

// Stands in for a camera picture, such as in CallScreen.
export function PersonOnCall({
  name,
  person,
  talking = false,
  frame,
  room,
  people,
  style,
}: PersonOnCallProps) {
  const look = usePeopleLook(people)
  const described = describePerson(name, person)
  const [frameForWidth, setFrameForWidth] = useState<CallFrame>('screen')

  // Your own picture fills the screen while it rings, and is a tile after that.
  function followWidth({ nativeEvent }: LayoutChangeEvent) {
    if (nativeEvent.layout.width <= WIDEST_TILE) {
      setFrameForWidth('tile')

      return
    }

    setFrameForWidth('screen')
  }

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[styles.whole, style]}
      onLayout={followWidth}
    >
      {room}
      <look.OnCall
        frame={frame ?? frameForWidth}
        isTalking={talking}
        person={described}
      />
    </View>
  )
}

function usePeopleLook(passedLook: PeopleLook | undefined): PeopleLook {
  const design = useDesign()

  return passedLook ?? design.people ?? defaultPeople
}

const styles = StyleSheet.create({
  whole: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
})
