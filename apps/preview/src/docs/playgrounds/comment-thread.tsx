import { CommentThread } from 'base-native/comment-thread'

import copy from '@/copy/comment-thread.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const threadWidth = { maxWidth: 340 }

export const commentThreadPlayground = createPlayground({
  control: CommentThread,
  apiRows: copy.api,
  importsByPath: {
    'base-native/comment-thread': { CommentThread },
  },
  start: (
    <CommentThread
      defaultComments={[
        {
          id: 'question',
          author: { id: 'ines', name: 'Inês Duarte' },
          text: copy.sampleComment,
          timeLabel: '09:12',
        },
        {
          id: 'answer',
          author: { id: 'noa', name: 'Noa Peretz' },
          text: copy.sampleAnswer,
          timeLabel: '09:40',
        },
      ]}
      number={1}
      quote={copy.sampleQuote}
      resolved={false}
      resolvedNote={copy.showcaseResolvedNote}
      style={threadWidth}
      user={{ id: 'noa', name: 'Noa Peretz' }}
      onResolvedChange={changesSetting('resolved')}
    />
  ),
  leavesOut: ['comments', 'defaultResolved', 'labels'],
  kinds: {
    number: { type: 'number', least: 1, most: 99, step: 1 },
  },
  dataTypes: { defaultComments: 'ThreadComment[]' },
  isWide: true,
})
