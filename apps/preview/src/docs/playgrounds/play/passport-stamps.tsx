import { PassportStamps } from 'touchmade/passport-stamps'

import copy from '@/copy/passport-stamps.json'

import { createPlayground } from '@/docs/playground-section/playground'

const bookWidth = { width: 300, maxWidth: '100%' } as const

export const passportStampsPlayground = createPlayground({
  control: PassportStamps,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/passport-stamps': { PassportStamps },
  },
  start: (
    <PassportStamps
      stamps={[
        {
          id: 'lisbon',
          place: 'Lisbon',
          region: 'Portugal',
          date: '12 Jun 2026',
          note: 'Tram 28 to the last stop',
        },
        {
          id: 'madrid',
          place: 'Madrid',
          region: 'España',
          date: '15 Jun 2026',
          note: 'Dinner at eleven at night',
        },
        {
          id: 'lyon',
          place: 'Lyon',
          region: 'France',
          date: '19 Jun 2026',
          note: 'Two rivers and one long lunch',
        },
      ]}
      style={bookWidth}
      title={copy.showcaseBook}
    />
  ),
})
