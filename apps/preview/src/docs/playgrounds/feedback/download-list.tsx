import { Button } from 'touchmade/button'
import { DownloadList } from 'touchmade/download-list'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/download-list.json'
import { createPlayground } from '@/docs/playground-section/playground'

const listWidth = { width: 340, maxWidth: '100%' } as const

export const downloadListPlayground = createPlayground({
  control: DownloadList,
  apiRows: copy.api,
  dataTypes: { downloads: 'Download[]' },
  otherKitParts: [Button, Switch],
  importsByPath: { 'touchmade/download-list': { DownloadList } },
  start: (
    <DownloadList
      downloads={[
        {
          id: 'map',
          title: 'Walking map',
          kind: 'pdf',
          state: 'done',
          receivedBytes: 48_000_000,
          totalBytes: 48_000_000,
        },
        {
          id: 'guide',
          title: 'Audio guide',
          kind: 'mp3',
          state: 'downloading',
          receivedBytes: 62_000_000,
          totalBytes: 140_000_000,
        },
        {
          id: 'film',
          title: 'Film of the coast',
          kind: 'mp4',
          state: 'failed',
          failedBy: 'connection',
          receivedBytes: 90_000_000,
          totalBytes: 410_000_000,
        },
      ]}
      freeBytes={3_400_000_000}
      style={listWidth}
      onContinue={function continueDownload() {}}
      onPause={function pauseDownload() {}}
      onRemove={function removeDownload() {}}
      onRetry={function retryDownload() {}}
    />
  ),
})
