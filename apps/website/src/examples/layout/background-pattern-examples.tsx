import {
  BackgroundPattern,
  type BackgroundPatternVariant,
} from 'touchmade/background-pattern'
import copy from '@/copy/background-pattern.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface PatternCase {
  api: string
  kind: BackgroundPatternVariant
  name: string
}

const PATTERN_CASES: readonly PatternCase[] = [
  { api: copy.gridApi, kind: 'grid', name: copy.grid },
  { api: copy.dotsApi, kind: 'dots', name: copy.dots },
  { api: copy.circlesApi, kind: 'circles', name: copy.circles },
]

function showPatternCase(pattern: PatternCase) {
  return (
    <ExampleCase
      key={pattern.kind}
      api={pattern.api}
      name={pattern.name}
      span="half"
    >
      <BackgroundPattern entrance="none" variant={pattern.kind} />
    </ExampleCase>
  )
}

export function BackgroundPatternExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.patternsNote} title={copy.patternsTitle}>
        {PATTERN_CASES.map(showPatternCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
