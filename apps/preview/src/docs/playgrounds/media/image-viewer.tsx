import { Button } from 'touchmade/button'
import { ImageViewer } from 'touchmade/image-viewer'

import copy from '@/copy/image-viewer.json'

import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const openViewer = changesSettingTo('open', true, 'handleOpenPress')

export const imageViewerPlayground = createPlayground({
  control: ImageViewer,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/image-viewer': { ImageViewer },
  },
  start: (
    <>
      <Button label={copy.showcase.title} onPress={openViewer} />
      <ImageViewer
        labels={copy.labels}
        pictures={copy.pictures}
        open={false}
        onOpenChange={changesSetting('open')}
        index={0}
        onIndexChange={changesSetting('index')}
      />
    </>
  ),
  leavesOut: ['defaultOpen', 'defaultIndex'],
  kinds: { index: { type: 'number', least: 0, most: 2, step: 1 } },
})
