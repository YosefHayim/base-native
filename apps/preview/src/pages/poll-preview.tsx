import { Poll } from 'base-native/poll'

import copy from '@/copy/poll.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PollPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.answersNote} title={copy.answersTitle}>
        <SampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <Poll
            description={copy.severalDescription}
            label={copy.severalQuestion}
            multiple
            options={copy.severalOptions}
          />
        </SampleCase>

        <SampleCase api={copy.onceApi} name={copy.onceName} span="half">
          <Poll
            changeable={false}
            label={copy.onceQuestion}
            options={copy.onceOptions}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.resultsNote} title={copy.resultsTitle}>
        <SampleCase api={copy.alwaysApi} name={copy.alwaysName} span="half">
          <Poll
            label={copy.alwaysQuestion}
            options={copy.alwaysOptions}
            results="always"
          />
        </SampleCase>

        <SampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <Poll
            closed
            defaultValue={['falafel']}
            label={copy.closedQuestion}
            options={copy.closedOptions}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
