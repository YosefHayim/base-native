import { FileIcon } from 'base-native/file-icon'

import copy from '@/copy/file-icon.json'

import { createPlayground } from '../playground-section/playground'

export const fileIconPlayground = createPlayground({
  control: FileIcon,
  apiRows: copy.api,
  importsByPath: { 'base-native/file-icon': { FileIcon } },
  start: <FileIcon kind="pdf" size="xl" />,
  leavesOut: ['width', 'height'],
  kinds: {
    kind: {
      type: 'choice',
      choices: ['pdf', 'docx', 'xlsx', 'png', 'mp4', 'mp3', 'zip'],
    },
  },
})
