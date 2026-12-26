import { type ThinkingStep, ThinkingTrail } from 'base-native/thinking-trail'

import copy from '@/copy/thinking-trail.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const refundSteps: readonly ThinkingStep[] = [
  {
    id: 'order',
    kind: 'read',
    title: copy.planRead,
    description: copy.planReadNote,
    timeLabel: copy.planReadTime,
    state: 'done',
  },
  {
    id: 'rules',
    kind: 'think',
    title: copy.planThink,
    timeLabel: copy.planThinkTime,
    state: 'done',
  },
  {
    id: 'refund',
    kind: 'run',
    title: copy.planRun,
    state: 'running',
  },
  {
    id: 'message',
    kind: 'write',
    title: copy.planWrite,
    state: 'waiting',
  },
]

const leaseSteps: readonly ThinkingStep[] = [
  {
    id: 'drive',
    kind: 'search',
    title: copy.foldedSearch,
    timeLabel: copy.foldedSearchTime,
    state: 'done',
  },
  {
    id: 'lease',
    kind: 'read',
    title: copy.foldedRead,
    description: copy.foldedReadNote,
    timeLabel: copy.foldedReadTime,
    state: 'done',
  },
  {
    id: 'reminder',
    kind: 'write',
    title: copy.foldedWrite,
    timeLabel: copy.foldedWriteTime,
    state: 'done',
  },
]

const publishSteps: readonly ThinkingStep[] = [
  {
    id: 'hours',
    kind: 'write',
    title: copy.failedWrite,
    timeLabel: copy.failedWriteTime,
    state: 'done',
  },
  {
    id: 'publish',
    kind: 'run',
    title: copy.failedRun,
    description: copy.failedRunNote,
    state: 'failed',
  },
]

export function ThinkingTrailPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.workNote} title={copy.workTitle}>
        <SampleCase api={copy.planApi} name={copy.planName} span="half">
          <ThinkingTrail steps={refundSteps} />
        </SampleCase>

        <SampleCase
          api={copy.foldedWorkApi}
          name={copy.foldedWorkName}
          span="half"
        >
          <ThinkingTrail defaultOpen={false} steps={refundSteps} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.endNote} title={copy.endTitle}>
        <SampleCase api={copy.foldedApi} name={copy.foldedName} span="half">
          <ThinkingTrail doneLabel={copy.foldedDone} steps={leaseSteps} />
        </SampleCase>

        <SampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <ThinkingTrail doneLabel={copy.failedDone} steps={publishSteps} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
