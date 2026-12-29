import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'
import copy from '@/copy/toggle-group.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const TOGGLE_CHOICES = [copy.left, copy.center, copy.right]

function showChoice(choice: string) {
  return (
    <ToggleGroupItem key={choice} value={choice}>
      {choice}
    </ToggleGroupItem>
  )
}

export function ToggleGroupPreview() {
  const [pickedChoice, setPickedChoice] = useState(copy.left)

  return (
    <SampleBoard>
      <SampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <SampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <ToggleGroup
            entrance="none"
            label={copy.sideLabel}
            type="single"
            value={pickedChoice}
            onValueChange={setPickedChoice}
          >
            {TOGGLE_CHOICES.map(showChoice)}
          </ToggleGroup>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
