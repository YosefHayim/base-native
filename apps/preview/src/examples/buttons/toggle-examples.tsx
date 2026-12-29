import { useState } from 'react'
import { Toggle } from 'touchmade/toggle'
import copy from '@/copy/toggle.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

type ToggleKind = 'controlled' | 'outline'

interface ToggleExample {
  kind: ToggleKind
  name: string
  api: string
}

const TOGGLE_EXAMPLES: readonly ToggleExample[] = [
  {
    kind: 'controlled',
    name: copy.controlledName,
    api: copy.controlledApi,
  },
  {
    kind: 'outline',
    name: copy.outlineName,
    api: copy.outlineApi,
  },
]

function ControlledToggle() {
  const [isPressed, setIsPressed] = useState(false)

  function handlePressedChange(nextPressed: boolean) {
    setIsPressed(nextPressed)
  }

  return (
    <Toggle
      entrance="none"
      pressed={isPressed}
      onPressedChange={handlePressedChange}
    >
      {copy.controlledLabel}
    </Toggle>
  )
}

function OutlineToggle() {
  return (
    <Toggle defaultPressed entrance="none" variant="outline">
      {copy.outlineLabel}
    </Toggle>
  )
}

function showToggleControl(kind: ToggleKind) {
  const isControlled = kind == 'controlled'

  if (isControlled) {
    return <ControlledToggle />
  }

  return <OutlineToggle />
}

function showToggleExample(example: ToggleExample) {
  const toggleControl = showToggleControl(example.kind)

  return (
    <ExampleCase
      key={example.kind}
      api={example.api}
      name={example.name}
      span="third"
    >
      {toggleControl}
    </ExampleCase>
  )
}

export function ToggleExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        {TOGGLE_EXAMPLES.map(showToggleExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
