import { Dot, type DotSize, type Presence } from 'touchmade/dot'
import copy from '@/copy/dot.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface DotExample {
  api: string
  name: string
  size: DotSize
}

const DOT_EXAMPLES: readonly DotExample[] = [
  { api: copy.smallApi, name: copy.small, size: 'sm' },
  { api: copy.mediumApi, name: copy.medium, size: 'md' },
  { api: copy.largeApi, name: copy.large, size: 'lg' },
  { api: copy.extraLargeApi, name: copy.extraLarge, size: 'xl' },
]

interface PresenceExample {
  api: string
  name: string
  presence: Presence
}

const PRESENCE_EXAMPLES: readonly PresenceExample[] = [
  { api: copy.onlineApi, name: copy.online, presence: 'online' },
  { api: copy.busyApi, name: copy.busy, presence: 'busy' },
  { api: copy.awayApi, name: copy.away, presence: 'away' },
  { api: copy.offlineApi, name: copy.offline, presence: 'offline' },
]

function showPresenceExample(example: PresenceExample) {
  return (
    <ExampleCase
      key={example.presence}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <Dot entrance="none" presence={example.presence} size="xl" />
    </ExampleCase>
  )
}

function showDotExample(example: DotExample) {
  return (
    <ExampleCase
      key={example.size}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <Dot entrance="none" size={example.size} />
    </ExampleCase>
  )
}

export function DotExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {DOT_EXAMPLES.map(showDotExample)}
      </ExampleGroup>

      <ExampleGroup note={copy.presenceNote} title={copy.presenceTitle}>
        {PRESENCE_EXAMPLES.map(showPresenceExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
