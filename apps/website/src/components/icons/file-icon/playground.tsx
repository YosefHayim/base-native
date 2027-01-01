import { FileIcon } from 'touchmade/file-icon'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
