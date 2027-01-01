import { Markdown } from 'touchmade/markdown'
import { ReplyActions } from 'touchmade/reply-actions'

import copy from '@/copy/reply-actions.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const fillsTile = { alignSelf: 'stretch' } as const

export function ReplyActionsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.allApi} name={copy.allName} span="half">
          <ReplyActions
            onRetry={keepAnswer}
            onShare={keepAnswer}
            onVoteChange={keepAnswer}
            style={fillsTile}
            text={copy.answerRest}
          >
            <Markdown text={copy.answerRest} />
          </ReplyActions>
        </ExampleCase>

        <ExampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <ReplyActions
            onRetry={keepAnswer}
            style={fillsTile}
            text={copy.answerOven}
          >
            <Markdown text={copy.answerOven} />
          </ReplyActions>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.goodApi} name={copy.goodName} span="half">
          <ReplyActions
            defaultVote="good"
            onVoteChange={keepAnswer}
            style={fillsTile}
            text={copy.answerRest}
          >
            <Markdown text={copy.answerRest} />
          </ReplyActions>
        </ExampleCase>

        <ExampleCase api={copy.quietApi} name={copy.quietName} span="half">
          <ReplyActions
            onRetry={keepAnswer}
            onVoteChange={keepAnswer}
            quiet
            style={fillsTile}
            text={copy.answerOven}
          >
            <Markdown text={copy.answerOven} />
          </ReplyActions>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function keepAnswer() {}
