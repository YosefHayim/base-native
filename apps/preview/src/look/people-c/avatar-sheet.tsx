import { StyleSheet, Text, View } from 'react-native'

import { chosenPeople } from '@/docs/example-people'

import { Face } from './face'

interface AvatarSheetProps {
  isDark: boolean
}

const PAPER = '#ffffff'
const NIGHT = '#0b0b0c'
const NAME_COLOR = '#6b6b70'
const NAME_COLOR_AT_NIGHT = '#9a9aa0'

// Only their names are known, so their faces are neutral.
const OTHER_NAMES = [
  'נועם פרץ',
  'فاطمة الزهراء',
  '李伟',
  'Ólafur',
  'Tom Weiss',
  'Ana Silva',
  'Kofi Mensah',
  'Zoe Hart',
  'Omar',
  '',
]

export function AvatarSheet({ isDark }: AvatarSheetProps) {
  return (
    <View style={[looks.sheet, isDark && looks.darkSheet]}>
      <View style={looks.largeRow}>
        {chosenPeople.map(function drawLarge({ name, person }) {
          return (
            <View key={name} style={looks.large}>
              <Face name={name} person={person} size={96} />
              <Text style={[looks.name, isDark && looks.darkName]}>{name}</Text>
            </View>
          )
        })}
      </View>
      <SmallRow size={40} />
      <SmallRow size={24} />
      <View style={looks.smallRow}>
        {OTHER_NAMES.map(function drawNeutral(name) {
          return <Face key={name} name={name} size={56} />
        })}
      </View>
    </View>
  )
}

interface SmallRowProps {
  size: number
}

function SmallRow({ size }: SmallRowProps) {
  return (
    <View style={looks.smallRow}>
      {chosenPeople.map(function drawSmall({ name, person }) {
        return <Face key={name} name={name} person={person} size={size} />
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  sheet: {
    gap: 24,
    maxWidth: 640,
    padding: 28,
    borderRadius: 20,
    backgroundColor: PAPER,
  },
  darkSheet: {
    backgroundColor: NIGHT,
  },
  largeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
    rowGap: 24,
  },
  large: {
    width: 96,
    gap: 8,
    alignItems: 'center',
  },
  name: {
    color: NAME_COLOR,
    fontSize: 12,
    textAlign: 'center',
  },
  darkName: {
    color: NAME_COLOR_AT_NIGHT,
  },
  smallRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
