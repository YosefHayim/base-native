import { Spinner, type SpinnerSize } from 'touchmade/spinner'
import copy from '@/copy/spinner.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface SpinnerExample {
  name: string
  api: string
  size: SpinnerSize
  label: string | null
}

function showSpinnerExample(example: SpinnerExample) {
  return (
    <ExampleCase
      key={example.size}
      api={example.api}
      name={example.name}
      span="third"
    >
      <Spinner entrance="none" label={example.label} size={example.size} />
    </ExampleCase>
  )
}

export function SpinnerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SPINNER_EXAMPLES.map(showSpinnerExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const SPINNER_EXAMPLES: readonly SpinnerExample[] = [
  {
    name: copy.small,
    api: copy.smallApi,
    size: 'sm',
    label: null,
  },
  {
    name: copy.extraLarge,
    api: copy.extraLargeApi,
    size: 'xl',
    label: null,
  },
  {
    name: copy.withLabel,
    api: copy.labelApi,
    label: copy.loadingLabel,
    size: 'md',
  },
]
