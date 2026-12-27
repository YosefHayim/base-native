import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import copy from '@/copy/toggle-group.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const TOGGLE_CHOICES = [copy.left, copy.center, copy.right]

interface ToggleGroupPreviewProps {
  onChoiceChange?: (nextChoice: string) => void
  pickedChoice?: string
}

function showChoice(choice: string) {
  return (
    <ToggleGroupItem key={choice} value={choice}>
      {choice}
    </ToggleGroupItem>
  )
}

export function ToggleGroupPreview({
  onChoiceChange,
  pickedChoice,
}: ToggleGroupPreviewProps) {
  const [storedChoice, setStoredChoice] = useState(copy.left)
  const shownChoice = pickedChoice ?? storedChoice

  function handleChoiceChange(nextChoice: string) {
    const isKeptHere = pickedChoice == null

    if (isKeptHere) {
      setStoredChoice(nextChoice)
    }

    const isMissingChange = onChoiceChange == null

    if (isMissingChange) {
      return
    }

    onChoiceChange(nextChoice)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.choiceNote} title={copy.choiceTitle}>
        <SampleCase api={copy.singleApi} name={copy.singleName} span="half">
          <ToggleGroup
            entrance="none"
            label={copy.sideLabel}
            type="single"
            value={shownChoice}
            onValueChange={handleChoiceChange}
          >
            {TOGGLE_CHOICES.map(showChoice)}
          </ToggleGroup>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
