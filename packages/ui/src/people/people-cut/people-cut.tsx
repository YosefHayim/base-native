import { CutPersonOnCall } from './people-cut-call'
import { readCutPerson } from './people-cut-person'
import {
  BlinkingPicture,
  SmallPicture,
  StillPicture,
} from './people-cut-picture'
import type { DrawnPersonProps, PeopleLook } from './people-look'

// Cut light: a few exact tones with sharp edges, as if cut out of paper, all
// lit by one window on the upper left.
export const cutPeople: PeopleLook = {
  name: 'cut',
  SmallAvatar: CutSmallAvatar,
  Avatar: CutAvatar,
  Portrait: CutPortrait,
  OnCall: CutPersonOnCall,
}

// Nobody sees a blink on 24 points, so a long list saves the work.
function CutSmallAvatar({ person }: DrawnPersonProps) {
  return <SmallPicture person={readCutPerson(person)} />
}

function CutAvatar({ person, blinks }: DrawnPersonProps) {
  const cutPerson = readCutPerson(person)

  if (blinks) {
    return <BlinkingPicture hasLowerLids={false} person={cutPerson} />
  }

  return <StillPicture hasLowerLids={false} person={cutPerson} />
}

function CutPortrait({ person, blinks }: DrawnPersonProps) {
  const cutPerson = readCutPerson(person)

  if (blinks) {
    return <BlinkingPicture hasLowerLids={true} person={cutPerson} />
  }

  return <StillPicture hasLowerLids={true} person={cutPerson} />
}
