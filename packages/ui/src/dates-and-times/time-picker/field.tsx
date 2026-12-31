import { prepareStyles, useStyles } from '../../design/design-provider'
import { type TimeFieldProps, TimeInput } from './input'
import { createTimePickerStyles } from './time-picker'

// The time field as the time picker draws it, for other controls of the kit.
export function TimeField(settings: TimeFieldProps) {
  const looks = useStyles(createTimePickerStyles)

  return <TimeInput {...settings} looks={looks} />
}

prepareStyles(createTimePickerStyles)
