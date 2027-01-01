import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Markdown } from 'touchmade/markdown'
import { ReplyActions } from 'touchmade/reply-actions'
import { StreamingText } from 'touchmade/streaming-text'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const answerWidth = { width: 280, maxWidth: '100%' } as const

export const replyActionsPlayground = createPlayground({
  control: ReplyActions,
  apiRows: copy.api,
  otherKitParts: [Bubble, BubbleContent, StreamingText],
  importsByPath: {
    'touchmade/markdown': { Markdown },
    'touchmade/reply-actions': { ReplyActions },
  },
  dataTypes: { vote: "'good' | 'bad' | null" },
  start: (
    <ReplyActions
      quiet={false}
      style={answerWidth}
      text={copy.answerRest}
      vote={null}
      onRetry={handleRetry}
      onShare={handleShare}
      onVoteChange={changesSetting('vote')}
    >
      <Markdown text={copy.answerRest} />
    </ReplyActions>
  ),
  leavesOut: ['defaultVote'],
})

function handleRetry() {}

function handleShare() {}
