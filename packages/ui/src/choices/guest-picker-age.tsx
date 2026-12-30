import { StyleSheet } from 'react-native'
import { GuestLine } from './guest-picker-row'
import type { GuestPickerWords } from './guest-picker-words'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'

interface GuestAgeProps {
  // 1 is the first child.
  child: number
  age: number | null
  maxAge: number
  words: GuestPickerWords
  disabled: boolean
  onAgeChange: (age: number) => void
}

export function GuestAge({
  child,
  age,
  maxAge,
  words,
  disabled,
  onAgeChange,
}: GuestAgeProps) {
  const name = words.ageOfChild(child)
  const ages = Array.from({ length: maxAge + 1 }, function toAge(_, years) {
    return years
  })

  function handleValueChange(chosenAge: string) {
    onAgeChange(Number(chosenAge))
  }

  return (
    <GuestLine disabled={disabled} name={name}>
      <Select
        disabled={disabled}
        entrance="none"
        value={writeAge(age)}
        onValueChange={handleValueChange}
      >
        <SelectTrigger label={name} style={styles.trigger}>
          <SelectValue placeholder={words.chooseAge} />
        </SelectTrigger>

        <SelectContent>
          {ages.map(function showAge(years) {
            return (
              <SelectItem key={years} value={String(years)}>
                {words.yearsOld(years)}
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </GuestLine>
  )
}

// The list has no choice for "not chosen yet", so nothing is marked then.
function writeAge(age: number | null): string {
  if (age == null) {
    return ''
  }

  return String(age)
}

const TRIGGER_WIDTH = 120

const styles = StyleSheet.create({
  trigger: {
    width: TRIGGER_WIDTH,
  },
})
