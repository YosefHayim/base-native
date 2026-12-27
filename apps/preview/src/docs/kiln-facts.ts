import type { SettingsGroup } from 'base-native/settings-screen'

// Rows that only show something, so the code under the playground can write them.
export const kilnFacts: SettingsGroup[] = [
  {
    id: 'kiln',
    title: 'My kiln',
    rows: [
      {
        kind: 'value',
        id: 'model',
        title: 'Model',
        icon: 'flame',
        value: 'Ember 60',
      },
      {
        kind: 'value',
        id: 'warmest',
        title: 'Warmest firing',
        icon: 'trend-up',
        value: '1,280 °C',
      },
      {
        kind: 'value',
        id: 'last-check',
        title: 'Last safety check',
        line: 'Once a year is enough',
        icon: 'shield',
        value: '12 March',
      },
    ],
  },
  {
    id: 'phone',
    title: 'On this phone',
    note: 'Photos of your pieces need most of the space.',
    rows: [
      {
        kind: 'value',
        id: 'space',
        title: 'Space used',
        icon: 'mobile',
        value: '1.2 GB',
      },
      {
        kind: 'value',
        id: 'copy',
        title: 'Last safe copy',
        alsoCalled: ['backup'],
        icon: 'cloud',
        value: 'Today, 7:40',
      },
      {
        kind: 'value',
        id: 'language',
        title: 'Language',
        icon: 'globe',
        value: 'English',
      },
    ],
  },
  {
    id: 'studio',
    title: 'My studio',
    rows: [
      {
        kind: 'value',
        id: 'city',
        title: 'City',
        icon: 'place',
        value: 'Haifa',
      },
      {
        kind: 'value',
        id: 'people',
        title: 'People',
        icon: 'people',
        value: '6',
      },
      {
        kind: 'value',
        id: 'since',
        title: 'Together since',
        icon: 'calendar',
        value: 'March 2024',
      },
    ],
  },
]
