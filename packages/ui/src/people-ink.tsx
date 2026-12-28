import { InkPersonOnCall } from './people-ink-call'
import { type InkHair, readInkPerson } from './people-ink-person'
import { InkPicture } from './people-ink-picture'
import type { DrawnPersonProps, PeopleLook } from './people-look'

// Ink and tone: one pen line that swells and thins over quiet washes.
export const inkPeople: PeopleLook = {
  name: 'ink',
  SmallAvatar: InkSmallAvatar,
  Avatar: InkAvatar,
  Portrait: InkPortrait,
  OnCall: InkPersonOnCall,
}

const TALL_HAIRS: readonly InkHair[] = ['bun', 'afro']

// Fewer and bolder lines. Nobody sees a blink on 24 points, so a long list
// saves the work.
function InkSmallAvatar({ person }: DrawnPersonProps) {
  const inkPerson = readInkPerson(person)
  let frame = { left: 31, top: 10, side: 143 }

  if (TALL_HAIRS.includes(inkPerson.shownHair)) {
    frame = { left: 29, top: 1, side: 151 }
  }

  return (
    <InkPicture
      blinks={false}
      boldness={2}
      detail={1}
      frame={frame}
      person={inkPerson}
    />
  )
}

function InkAvatar({ person, blinks }: DrawnPersonProps) {
  return (
    <InkPicture
      blinks={blinks}
      boldness={1.25}
      detail={2}
      frame={{ left: 15, top: -1, side: 176 }}
      person={readInkPerson(person)}
    />
  )
}

function InkPortrait({ person, blinks }: DrawnPersonProps) {
  return (
    <InkPicture
      blinks={blinks}
      boldness={0.84}
      detail={3}
      frame={{ left: 12, top: -2, side: 184 }}
      person={readInkPerson(person)}
    />
  )
}
