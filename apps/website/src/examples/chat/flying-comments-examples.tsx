import type { FlyingComment } from 'touchmade/flying-comments'
import { FlyingComments } from 'touchmade/flying-comments'

import copy from '@/copy/flying-comments.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { Sunset } from './flying-comments-sunset'

const noComments: readonly FlyingComment[] = []

const crowd = Array.from({ length: 300 }, function writeComment(_, place) {
  let text = copy.crowdComment

  if (place % 5 == 0) {
    text = copy.crowdLongComment
  }

  return { id: `${place}`, text }
})

export function FlyingCommentsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.crowdApi} name={copy.crowdName} span="full">
          <FlyingComments comments={crowd} entrance="none" waitingLimit={6}>
            <Sunset height={240} />
          </FlyingComments>
        </ExampleCase>

        <ExampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <FlyingComments comments={copy.comments} entrance="none" lanes={2}>
            <Sunset height={190} />
          </FlyingComments>
        </ExampleCase>

        <ExampleCase line={copy.emptyLine} name={copy.emptyName} span="half">
          <FlyingComments comments={noComments} entrance="none">
            <Sunset height={190} />
          </FlyingComments>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
