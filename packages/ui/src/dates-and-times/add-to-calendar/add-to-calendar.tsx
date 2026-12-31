import { StatusButton } from '../../buttons/status-button/status-button'
import type { ColorToken } from '../../design/design/design'
import { Icon } from '../../icons/icon/icon'
import {
  type AddToCalendarProps,
  AddToCalendarRoot,
  type AddToCalendarVariant,
  type CalendarButtonSettings,
} from './parts'

export type { CalendarChoice } from './choices'
export type { EventForCalendar } from './file'
export { writeCalendarFile } from './file'
export { writeCalendarLink } from './links'
export type {
  AddToCalendarSize,
  AddToCalendarVariant,
  AddToPhone,
} from './parts'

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
