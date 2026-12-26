import type { CatalogueHref } from '../docs/catalogue'
import type { Stay } from './stay-screen'

export type StayFileName =
  'avatar.tsx' | 'badge.tsx' | 'button.tsx' | 'calendar.tsx' | 'switch.tsx'

interface StayFile {
  fileName: StayFileName
  controlName: string
  href: CatalogueHref
}

export const stayFiles: readonly StayFile[] = [
  {
    fileName: 'avatar.tsx',
    controlName: 'avatar',
    href: '/components/avatar',
  },
  {
    fileName: 'badge.tsx',
    controlName: 'badge',
    href: '/components/badge',
  },
  {
    fileName: 'button.tsx',
    controlName: 'button',
    href: '/components/button',
  },
  {
    fileName: 'calendar.tsx',
    controlName: 'calendar',
    href: '/components/calendar',
  },
  {
    fileName: 'switch.tsx',
    controlName: 'switch',
    href: '/components/switch',
  },
]

export function writeUsageCode(fileName: StayFileName, stay: Stay): string {
  switch (fileName) {
    case 'avatar.tsx':
      return [
        '<Avatar size="lg">',
        '  <AvatarFallback>AS</AvatarFallback>',
        '</Avatar>',
      ].join('\n')

    case 'badge.tsx':
      if (stay.isBooked) {
        return '<Badge variant="primary">\n  Booked\n</Badge>'
      }

      return '<Badge variant="outline">\n  Free\n</Badge>'

    case 'button.tsx':
      if (stay.isBooked) {
        return [
          '<Button',
          '  label="Cancel booking"',
          '  variant="outline"',
          '  size="lg"',
          '  onPress={cancelStay}',
          '/>',
        ].join('\n')
      }

      return [
        '<Button',
        '  label="Book the stay"',
        '  size="lg"',
        '  onPress={bookStay}',
        '/>',
      ].join('\n')

    case 'calendar.tsx':
      return [
        '<Calendar',
        '  captionLayout="dropdown"',
        '  mode="range"',
        '  value={{',
        `    from: ${writeDay(stay.dates.from)},`,
        `    to: ${writeDay(stay.dates.to)},`,
        '  }}',
        '  onValueChange={setDates}',
        '/>',
      ].join('\n')

    case 'switch.tsx':
      return [
        '<Switch',
        `  checked={${stay.hasPickup}}`,
        '  onCheckedChange={setPickup}',
        '/>',
      ].join('\n')
  }
}

function writeDay(day: Date | null): string {
  if (day == null) {
    return 'null'
  }

  return `new Date(${day.getFullYear()}, ${day.getMonth()}, ${day.getDate()})`
}
