import { Markdown } from 'touchmade/markdown'
import { ReplyActions } from 'touchmade/reply-actions'

import copy from '@/copy/reply-actions.json'

const sampleWidth = { width: 190, alignSelf: 'center' } as const

export function ReplyActionsSample() {
  return (
    <ReplyActions
      defaultVote="good"
      entrance="none"
      onRetry={keepAnswer}
      onShare={keepAnswer}
      onVoteChange={keepAnswer}
      style={sampleWidth}
      text={copy.sampleAnswer}
    >
      <Markdown text={copy.sampleAnswer} />
    </ReplyActions>
  )
}

function keepAnswer() {}
