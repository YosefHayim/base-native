import { Poll } from 'touchmade/poll'

import copy from '@/copy/poll.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PollExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.answersNote} title={copy.answersTitle}>
        <ExampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <Poll
            description={copy.severalDescription}
            label={copy.severalQuestion}
            multiple
            options={copy.severalOptions}
          />
        </ExampleCase>

        <ExampleCase api={copy.onceApi} name={copy.onceName} span="half">
          <Poll
            changeable={false}
            label={copy.onceQuestion}
            options={copy.onceOptions}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.resultsNote} title={copy.resultsTitle}>
        <ExampleCase api={copy.alwaysApi} name={copy.alwaysName} span="half">
          <Poll
            label={copy.alwaysQuestion}
            options={copy.alwaysOptions}
            results="always"
          />
        </ExampleCase>

        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <Poll
            closed
            defaultValue={['falafel']}
            label={copy.closedQuestion}
            options={copy.closedOptions}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
