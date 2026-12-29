import { useState } from 'react'

// undefined means that the app doesn't pass the value. null is a real value, such
// as "nothing is chosen".
export function readPassedOrOwn<Value>(
  passedValue: Value | undefined,
  ownValue: Value,
): Value {
  if (passedValue === undefined) {
    return ownValue
  }

  return passedValue
}

// One rule for who keeps a value: the value of the app always wins, the control
// keeps its own only without one, and the app hears every change.
export function useOwnValue<Value, NextValue extends Value = Value>(
  passedValue: Value | undefined,
  startingValue: Value | (() => Value),
  onChange?: ((nextValue: NextValue) => void) | undefined,
): [Value, (nextValue: NextValue) => void] {
  const [ownValue, setOwnValue] = useState(startingValue)
  const shownValue = readPassedOrOwn(passedValue, ownValue)

  function changeValue(nextValue: NextValue) {
    if (passedValue === undefined) {
      setOwnValue(nextValue)
    }

    onChange?.(nextValue)
  }

  return [shownValue, changeValue]
}
