import { InlineCta } from 'touchmade/inline-cta'

import copy from '@/copy/inline-cta.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const wholeWidth = { maxWidth: '100%' } as const

export const inlineCtaPlayground = createPlayground({
  control: InlineCta,
  apiRows: copy.api,
  importsByPath: { 'touchmade/inline-cta': { InlineCta } },
  start: (
    <InlineCta
      icon="bell"
      title={copy.remindTitle}
      description={copy.remindDescription}
      actionLabel={copy.remindAction}
      doneLabel={copy.remindDone}
      done={false}
      onAction={changesSettingTo('done', true, 'handleAction')}
      onUndo={changesSettingTo('done', false, 'handleUndo')}
      style={wholeWidth}
    />
  ),
  leavesOut: ['defaultDone', 'children'],
  isWide: true,
})
