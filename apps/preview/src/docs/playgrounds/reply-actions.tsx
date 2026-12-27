import { Markdown } from 'base-native/markdown'
import { ReplyActions } from 'base-native/reply-actions'

import copy from '@/copy/reply-actions.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const answerWidth = { width: 280, maxWidth: '100%' } as const

export const replyActionsPlayground = createPlayground({
  control: ReplyActions,
  apiRows: copy.api,
  importsByPath: {
    'base-native/markdown': { Markdown },
    'base-native/reply-actions': { ReplyActions },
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
