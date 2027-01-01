import { Label } from 'touchmade/label'
import { ScrollFade } from 'touchmade/scroll-fade'

import copy from '@/copy/scroll-fade.json'

import { createPlayground } from '@/docs/playground-section/playground'

const looks = {
  window: { width: 260, height: 140 },
}

export const scrollFadePlayground = createPlayground({
  control: ScrollFade,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/label': { Label },
    'touchmade/scroll-fade': { ScrollFade },
  },
  start: (
    <ScrollFade
      edges="both"
      fadeSize={48}
      label={copy.ownRow}
      style={looks.window}
    >
      <Label>{copy.playgroundChildren}</Label>
    </ScrollFade>
  ),
  leavesOut: ['orientation', 'fadeColor', 'track'],
  kinds: { fadeSize: { type: 'number', least: 0, most: 80, step: 4 } },
})
