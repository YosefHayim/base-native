import { CommentThread } from 'touchmade/comment-thread'

import copy from '@/copy/comment-thread.json'

import { giveFace } from '@/docs/example-apps/example-people'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const threadWidth = { maxWidth: 340 }

export const commentThreadPlayground = createPlayground({
  control: CommentThread,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/comment-thread': { CommentThread },
  },
  start: (
    <CommentThread
      defaultComments={[
        {
          id: 'question',
          author: giveFace(copy.people.ines),
          text: copy.sampleComment,
          timeLabel: '09:12',
        },
        {
          id: 'answer',
          author: giveFace(copy.people.noa),
          text: copy.sampleAnswer,
          timeLabel: '09:40',
        },
      ]}
      number={1}
      quote={copy.sampleQuote}
      resolved={false}
      resolvedNote={copy.showcaseResolvedNote}
      style={threadWidth}
      user={giveFace(copy.people.noa)}
      onResolvedChange={changesSetting('resolved')}
    />
  ),
  leavesOut: ['comments', 'defaultResolved', 'labels'],
  kinds: {
    number: { type: 'number', least: 1, most: 99, step: 1 },
  },
  dataTypes: { defaultComments: 'ThreadComment[]', user: 'CommentAuthor' },
  isWide: true,
})
