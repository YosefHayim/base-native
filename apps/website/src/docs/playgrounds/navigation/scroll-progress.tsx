import { Label } from 'touchmade/label'
import {
  ScrollProgress,
  ScrollProgressGroup,
  ScrollProgressView,
  ScrollSection,
} from 'touchmade/scroll-progress'

import copy from '@/copy/scroll-progress.json'

import { createPlayground } from '@/docs/playground-section/playground'

const looks = {
  page: { width: 300, maxWidth: '100%' as const },
  window: { height: 200 },
  text: { gap: 24, paddingVertical: 16 },
}

export const scrollProgressPlayground = createPlayground({
  control: ScrollProgress,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/label': { Label },
    'touchmade/scroll-progress': {
      ScrollProgress,
      ScrollProgressGroup,
      ScrollProgressView,
      ScrollSection,
    },
  },
  start: (
    <ScrollProgressGroup style={looks.page}>
      <ScrollProgress variant="bar" />
      <ScrollProgressView contentStyle={looks.text} style={looks.window}>
        <ScrollSection title={copy.sections[1]?.title ?? ''}>
          <Label>{copy.sections[1]?.paragraphs[0]}</Label>
        </ScrollSection>
        <ScrollSection title={copy.sections[2]?.title ?? ''}>
          <Label>{copy.sections[2]?.paragraphs[2]}</Label>
        </ScrollSection>
        <ScrollSection title={copy.sections[4]?.title ?? ''}>
          <Label>{copy.sections[4]?.paragraphs[1]}</Label>
        </ScrollSection>
      </ScrollProgressView>
    </ScrollProgressGroup>
  ),
  leavesOut: ['track'],
})
