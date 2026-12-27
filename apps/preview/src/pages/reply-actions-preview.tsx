import { Markdown } from 'base-native/markdown'
import { ReplyActions } from 'base-native/reply-actions'

import copy from '@/copy/reply-actions.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const fillsTile = { alignSelf: 'stretch' } as const

export function ReplyActionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.allApi} name={copy.allName} span="half">
          <ReplyActions
            onRetry={keepAnswer}
            onShare={keepAnswer}
            onVoteChange={keepAnswer}
            style={fillsTile}
            text={copy.answerRest}
          >
            <Markdown text={copy.answerRest} />
          </ReplyActions>
        </SampleCase>

        <SampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <ReplyActions
            onRetry={keepAnswer}
            style={fillsTile}
            text={copy.answerOven}
          >
            <Markdown text={copy.answerOven} />
          </ReplyActions>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.goodApi} name={copy.goodName} span="half">
          <ReplyActions
            defaultVote="good"
            onVoteChange={keepAnswer}
            style={fillsTile}
            text={copy.answerRest}
          >
            <Markdown text={copy.answerRest} />
          </ReplyActions>
        </SampleCase>

        <SampleCase api={copy.quietApi} name={copy.quietName} span="half">
          <ReplyActions
            onRetry={keepAnswer}
            onVoteChange={keepAnswer}
            quiet
            style={fillsTile}
            text={copy.answerOven}
          >
            <Markdown text={copy.answerOven} />
          </ReplyActions>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function keepAnswer() {}
