import type { PeopleLook } from 'touchmade/people-look'
import { PersonDrawing, PersonOnCall } from 'touchmade/person-drawing'

import { CeramicsStudio, QuietRoom } from './call-rooms-example'
import { noa, you } from './example-people'

// Who calls in every example, with the face she has in the video.
export const noaCalling = {
  name: 'Noa Levi',
  portrait: <PersonDrawing blinks name="Noa Levi" person={noa} size={128} />,
}

interface NoaInHerStudioProps {
  isTalking?: boolean
  people?: PeopleLook
}

// Drawn people in place of a camera, so a call looks like one in the docs.
export function NoaInHerStudio({
  isTalking = false,
  people,
}: NoaInHerStudioProps) {
  return (
    <PersonOnCall
      name="Noa Levi"
      people={people}
      person={noa}
      room={<CeramicsStudio />}
      talking={isTalking}
    />
  )
}

interface YouAtHomeProps {
  people?: PeopleLook
}

export function YouAtHome({ people }: YouAtHomeProps) {
  return (
    <PersonOnCall
      frame="tile"
      name="You"
      people={people}
      person={you}
      room={<QuietRoom />}
    />
  )
}
