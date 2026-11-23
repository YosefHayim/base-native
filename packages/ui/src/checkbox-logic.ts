export type CheckboxChecked = boolean | 'indeterminate'

export type CheckboxMark = 'empty' | 'checked' | 'mixed'

export function pickCheckboxMark(checked: CheckboxChecked): CheckboxMark {
  switch (checked) {
    case 'indeterminate':
      return 'mixed'

    case true:
      return 'checked'

    case false:
      return 'empty'
  }
}

export function pickNextChecked(checked: CheckboxChecked): boolean {
  switch (checked) {
    case 'indeterminate':
      return true

    case true:
      return false

    case false:
      return true
  }
}
