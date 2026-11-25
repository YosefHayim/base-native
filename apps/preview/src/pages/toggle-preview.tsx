import { Toggle } from 'base-native/toggle'
import { useState } from 'react'
import copy from '@/copy/toggle.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

type ToggleKind = 'controlled' | 'outline'

interface ToggleSample {
  kind: ToggleKind
  name: string
  api: string
}

const TOGGLE_SAMPLES: readonly ToggleSample[] = [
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

function showToggleSample(sample: ToggleSample) {
  const toggleControl = showToggleControl(sample.kind)

  return (
    <SampleCase
      key={sample.kind}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      {toggleControl}
    </SampleCase>
  )
}

export function TogglePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        {TOGGLE_SAMPLES.map(showToggleSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
