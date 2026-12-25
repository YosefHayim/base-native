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
        return '<Badge variant="default">\n  Booked\n</Badge>'
      }

      return '<Badge variant="outline">\n  Free\n</Badge>'

    case 'button.tsx':
      if (stay.isBooked) {
        return [
          '<Button',
          '  label="Cancel booking"',
          '  variant="outline"',
          '  size="large"',
          '  onPress={cancelStay}',
          '/>',
        ].join('\n')
      }

      return [
        '<Button',
        '  label="Book the stay"',
        '  size="large"',
        '  onPress={bookStay}',
        '/>',
      ].join('\n')

    case 'calendar.tsx':
      return [
        '<Calendar',
        '  mode="range"',
        '  selected={{',
        `    from: ${writeDay(stay.dates.from)},`,
        `    to: ${writeDay(stay.dates.to)},`,
        '  }}',
        '  onSelect={setDates}',
        '/>',
      ].join('\n')

    case 'switch.tsx':
      return [
        '<Switch',
        `  isOn={${stay.hasPickup}}`,
        '  onToggle={setPickup}',
        '/>',
      ].join('\n')
  }
}

function writeDay(day: Date | null): string {
  if (day == null) {
    return 'null'
  }

  const monthAndDay = day.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return `'${monthAndDay}'`
}
