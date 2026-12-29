import { Card, CardDescription, CardTitle } from 'touchmade/card'
import { GlowBorder } from 'touchmade/glow-border'
import { InputGroup, InputGroupInput } from 'touchmade/input-group'

import copy from '@/copy/glow-border.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const glowBorderPlayground = createPlayground({
  control: GlowBorder,
  apiRows: copy.api,
  otherKitParts: [InputGroup, InputGroupInput],
  importsByPath: {
    'touchmade/card': { Card, CardDescription, CardTitle },
    'touchmade/glow-border': { GlowBorder },
  },
  start: (
    <GlowBorder active={true} radius={10} thickness={1.5}>
      <Card entrance="none">
        <CardTitle>{copy.workingTitle}</CardTitle>
        <CardDescription>{copy.workingLine}</CardDescription>
      </Card>
    </GlowBorder>
  ),
  kinds: {
    radius: { type: 'number', least: 0, most: 40, step: 2 },
    thickness: { type: 'number', least: 1, most: 4, step: 0.5 },
  },
})
