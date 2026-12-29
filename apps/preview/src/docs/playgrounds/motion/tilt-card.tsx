import { CardDescription, CardHeader, CardTitle } from 'touchmade/card'
import { QrCode } from 'touchmade/qr-code'
import { TiltCard, TiltLayer } from 'touchmade/tilt-card'

import copy from '@/copy/tilt-card.json'

import { createPlayground } from '@/docs/playground-section/playground'

const cardWidth = { width: 260 }
const roomAtEdge = { padding: 28 }

export const tiltCardPlayground = createPlayground({
  control: TiltCard,
  apiRows: copy.api,
  otherKitParts: [QrCode],
  importsByPath: {
    'touchmade/card': { CardDescription, CardHeader, CardTitle },
    'touchmade/tilt-card': { TiltCard, TiltLayer },
  },
  start: (
    <TiltCard degrees={8} light={true} radius={16} style={cardWidth}>
      <TiltLayer depth={60} style={roomAtEdge}>
        <CardHeader>
          <CardTitle>{copy.showcaseMuseum}</CardTitle>
          <CardDescription>{copy.showcaseKind}</CardDescription>
        </CardHeader>
      </TiltLayer>
    </TiltCard>
  ),
  leavesOut: ['listenToPhone', 'onPress', 'label'],
  alsoTries: ['TiltLayer depth'],
  kinds: {
    degrees: { type: 'number', least: 0, most: 20, step: 1 },
    radius: { type: 'number', least: 0, most: 40, step: 2 },
  },
})
