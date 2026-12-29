import { FileIcon } from 'touchmade/file-icon'

import copy from '@/copy/file-icon.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const fileIconPlayground = createPlayground({
  control: FileIcon,
  apiRows: copy.api,
  importsByPath: { 'touchmade/file-icon': { FileIcon } },
  start: <FileIcon kind="pdf" size="xl" />,
  leavesOut: ['width', 'height'],
  kinds: {
    kind: {
      type: 'choice',
      choices: ['pdf', 'docx', 'xlsx', 'png', 'mp4', 'mp3', 'zip'],
    },
  },
})
