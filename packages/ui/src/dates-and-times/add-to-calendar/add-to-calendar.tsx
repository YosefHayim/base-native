import { StatusButton } from '../buttons/status-button'
import type { ColorToken } from '../design/design'
import { Icon } from '../icons/icon'
import {
  type AddToCalendarProps,
  AddToCalendarRoot,
  type AddToCalendarVariant,
  type CalendarButtonSettings,
} from './add-to-calendar-parts'

export type { CalendarChoice } from './add-to-calendar-choices'
export type { EventForCalendar } from './add-to-calendar-file'
export { writeCalendarFile } from './add-to-calendar-file'
export { writeCalendarLink } from './add-to-calendar-links'
export type {
  AddToCalendarSize,
  AddToCalendarVariant,
  AddToPhone,
} from './add-to-calendar-parts'

const ICON_SIZE = 18

export function AddToCalendar({
  variant = 'outline',
  size = 'md',
  ...settings
}: AddToCalendarProps) {
  // The button that opens the list of calendars.
  function showButton({ isSaved, ...button }: CalendarButtonSettings) {
    return (
      <StatusButton
        {...button}
        entrance="none"
        icon={
          <Icon
            color={pickIconColor(variant)}
            height={ICON_SIZE}
            name={pickIconName(isSaved)}
            width={ICON_SIZE}
          />
        }
        size={size}
        variant={variant}
      />
    )
  }

  return <AddToCalendarRoot {...settings} showButton={showButton} />
}

// A tick once the event is in the calendar.
function pickIconName(isSaved: boolean) {
  if (isSaved) {
    return 'check'
  }

  return 'calendar'
}

function pickIconColor(variant: AddToCalendarVariant): ColorToken {
  switch (variant) {
    case 'primary':
      return 'primaryForeground'

    case 'secondary':
      return 'secondaryForeground'

    case 'outline':
    case 'ghost':
      return 'foreground'
  }
}
