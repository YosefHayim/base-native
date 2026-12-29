import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'
import copy from '@/copy/toggle-group.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const TOGGLE_CHOICES = [copy.left, copy.center, copy.right]

function showChoice(choice: string) {
  return (
    <ToggleGroupItem key={choice} value={choice}>
      {choice}
    </ToggleGroupItem>
  )
}

export function ToggleGroupExamples() {
  const [pickedChoice, setPickedChoice] = useState(copy.left)

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <ExampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <ToggleGroup
            entrance="none"
            label={copy.sideLabel}
            type="single"
            value={pickedChoice}
            onValueChange={setPickedChoice}
          >
            {TOGGLE_CHOICES.map(showChoice)}
          </ToggleGroup>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
