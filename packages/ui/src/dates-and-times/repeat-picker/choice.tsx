import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../choices/select/select'

interface RepeatChoiceProps<Choice extends string> {
  value: Choice
  choices: readonly { value: Choice; label: string }[]
  // What a screen reader says before the choice. Nothing is shown.
  label: string
  disabled: boolean
  onValueChange: (choice: Choice) => void
}

// A short list inside the sentence, such as "weeks" or "the last Friday".
export function RepeatChoice<Choice extends string>({
  value,
  choices,
  label,
  disabled,
  onValueChange,
}: RepeatChoiceProps<Choice>) {
  function handleValueChange(pressedValue: string) {
    const pressedChoice = choices.find(function isPressed(choice) {
      return choice.value == pressedValue
    })

    if (pressedChoice != null && pressedChoice.value != value) {
      onValueChange(pressedChoice.value)
    }
  }

  return (
    <Select
      disabled={disabled}
      entrance="none"
      value={value}
      onValueChange={handleValueChange}
    >
      <SelectTrigger label={label}>
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        {choices.map(function showChoice(choice) {
          return (
            <SelectItem key={choice.value} value={choice.value}>
              {choice.label}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
