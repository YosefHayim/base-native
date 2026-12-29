import { Markdown } from 'touchmade/markdown'
import { ReplyActions } from 'touchmade/reply-actions'

import copy from '@/copy/reply-actions.json'

const cardPictureWidth = { width: 190, alignSelf: 'center' } as const

export function ReplyActionsCardPicture() {
  return (
    <ReplyActions
      defaultVote="good"
      entrance="none"
      onRetry={keepAnswer}
      onShare={keepAnswer}
      onVoteChange={keepAnswer}
      style={cardPictureWidth}
      text={copy.sampleAnswer}
    >
      <Markdown text={copy.sampleAnswer} />
    </ReplyActions>
  )
}

function keepAnswer() {}
