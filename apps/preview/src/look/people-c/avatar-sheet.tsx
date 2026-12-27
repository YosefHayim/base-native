import { StyleSheet, Text, View } from 'react-native'

import { type Person, pickPerson } from './people'
import { Portrait } from './portrait'

interface AvatarSheetProps {
  names: readonly string[]
  isDark: boolean
}

const PAPER = '#ffffff'
const NIGHT = '#0b0b0c'
const NAME_COLOR = '#6b6b70'
const NAME_COLOR_AT_NIGHT = '#9a9aa0'

export function AvatarSheet({ names, isDark }: AvatarSheetProps) {
  const people = names.map(function meet(name) {
    return { name, person: pickPerson(name) }
  })

  return (
    <View style={[looks.sheet, isDark && looks.darkSheet]}>
      <View style={looks.row}>
        {people.map(function drawLarge({ name, person }) {
          return (
            <View key={name} style={looks.large}>
              <Portrait blinks={true} person={person} side={96} />
              <Text style={[looks.name, isDark && looks.darkName]}>{name}</Text>
            </View>
          )
        })}
      </View>
      <SmallRow people={people} side={40} />
      <SmallRow people={people} side={24} />
    </View>
  )
}

interface SmallRowProps {
  people: readonly { name: string; person: Person }[]
  side: number
}

function SmallRow({ people, side }: SmallRowProps) {
  return (
    <View style={looks.smallRow}>
      {people.map(function drawSmall({ name, person }) {
        return <Portrait key={name} person={person} side={side} />
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  sheet: {
    gap: 24,
    padding: 28,
    borderRadius: 20,
    backgroundColor: PAPER,
  },
  darkSheet: {
    backgroundColor: NIGHT,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
    rowGap: 24,
    maxWidth: 716,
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
    gap: 14,
  },
})
