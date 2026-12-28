import { renderToStaticMarkup } from 'react-dom/server'
import { Avatar } from 'touchmade/avatar'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import type { DrawnPersonProps, PeopleLook } from 'touchmade/people-look'
import { PersonDrawing } from 'touchmade/person-drawing'
import { Text } from 'touchmade/text'
import { expect, test } from 'vitest'

function WrittenBlink({ blinks }: DrawnPersonProps) {
  if (blinks) {
    return <Text>blinks</Text>
  }

  return <Text>still</Text>
}

function NobodyOnCall() {
  return null
}

// Writes whether somebody blinks instead of drawing them.
const writtenPeople: PeopleLook = {
  name: 'written',
  SmallAvatar: WrittenBlink,
  Avatar: WrittenBlink,
  Portrait: WrittenBlink,
  OnCall: NobodyOnCall,
}

const writtenDesign = createDesign({ people: writtenPeople })

function drawAt(size: number) {
  return renderToStaticMarkup(
    <DesignProvider design={writtenDesign}>
      <PersonDrawing blinks={true} name="Maya Levin" size={size} />
    </DesignProvider>,
  )
}

test('an avatar is seen in its first frame, like the name beside it', function checkFirstFrame() {
  const firstFrame = renderToStaticMarkup(<Avatar name="Maya Levin" />)

  expect(firstFrame).not.toContain('opacity:0')
})

test('an avatar enters as the app chose for everything', function checkEntrance() {
  const popDesign = createDesign({ motion: { entrance: 'pop' } })
  const firstFrame = renderToStaticMarkup(
    <DesignProvider design={popDesign}>
      <Avatar name="Maya Levin" />
    </DesignProvider>,
  )

  expect(firstFrame).toContain('scale(0.6)')
})

test.each([24, 32, 40, 47])(
  'a person of %i points never blinks',
  function checkSmall(size) {
    expect(drawAt(size)).toContain('still')
  },
)

test.each([48, 80, 200])(
  'a person of %i points blinks',
  function checkLarge(size) {
    expect(drawAt(size)).toContain('blinks')
  },
)
