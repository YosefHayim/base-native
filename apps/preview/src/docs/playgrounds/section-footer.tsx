import { Button } from 'touchmade/button'
import { SectionFooter } from 'touchmade/section-footer'

import copy from '@/copy/section-footer.json'

import { createPlayground } from '../playground-section/playground'

export const sectionFooterPlayground = createPlayground({
  control: SectionFooter.Root,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/section-footer': { SectionFooter },
  },
  start: (
    <SectionFooter.Root>
      <SectionFooter.Actions>
        <Button label={copy.showcaseCancel} variant="outline" />
        <Button label={copy.showcaseSave} />
      </SectionFooter.Actions>
    </SectionFooter.Root>
  ),
  isWide: true,
})
