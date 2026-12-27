import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import { chosenPeople } from '@/docs/example-people'

import { PersonAvatar } from './person-avatar'

// Only their names are known, so their faces are neutral.
const OTHER_NAMES = ['נועם פרץ', 'فاطمة الزهراء', '李伟', 'Ólafur', '']

export interface Ground {
  page: string
  ink: string
  quiet: string
  line: string
}

export const LIGHT_GROUND: Ground = {
  page: '#ffffff',
  ink: '#121214',
  quiet: '#6c6c72',
  line: '#e8e8eb',
}

export const DARK_GROUND: Ground = {
  page: '#0d0d0f',
  ink: '#f4f4f5',
  quiet: '#9c9ca3',
  line: '#27272b',
}

interface AvatarWallProps {
  ground: Ground
}

export function AvatarWall({ ground }: AvatarWallProps) {
  const viewport = useWindowDimensions()
  const isOnPhone = viewport.width < 480
  const panel = { backgroundColor: ground.page, borderColor: ground.line }

  return (
    <View style={[looks.panel, panel]}>
      <View style={looks.large}>
        {chosenPeople.map(function drawLargeFace({ name, person }) {
          return (
            <View key={name} style={looks.named}>
              <PersonAvatar name={name} person={person} size={96} />
              <Text style={[looks.name, { color: ground.ink }]}>{name}</Text>
            </View>
          )
        })}
      </View>

      <View style={looks.side}>
        <View style={[looks.middle, isOnPhone && looks.middleOnPhone]}>
          {chosenPeople.map(function drawMiddleFace({ name, person }) {
            return (
              <PersonAvatar key={name} name={name} person={person} size={40} />
            )
          })}
        </View>
        <View style={[looks.small, isOnPhone && looks.smallOnPhone]}>
          {chosenPeople.map(function drawSmallFace({ name, person }) {
            return (
              <PersonAvatar key={name} name={name} person={person} size={24} />
            )
          })}
        </View>

        <View style={[looks.others, { borderColor: ground.line }]}>
          {OTHER_NAMES.map(function drawOtherFace(name) {
            return (
              <View key={name} style={looks.otherNamed}>
                <PersonAvatar name={name} size={56} />
                <Text style={[looks.name, { color: ground.quiet }]}>
                  {name || 'no name'}
                </Text>
              </View>
            )
          })}
        </View>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  panel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
    paddingHorizontal: 24,
    paddingVertical: 36,
    borderRadius: 28,
    borderWidth: 1,
  },
  large: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    flexShrink: 1,
    columnGap: 8,
    rowGap: 28,
    maxWidth: 680,
  },
  named: {
    alignItems: 'center',
    gap: 10,
    width: 96,
  },
  name: {
    fontSize: 13,
    textAlign: 'center',
  },
  side: {
    flexShrink: 1,
    gap: 28,
    maxWidth: 376,
  },
  middle: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 24,
    rowGap: 16,
  },
  small: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 14,
  },
  // Six faces in a row on a phone.
  middleOnPhone: {
    columnGap: 12,
  },
  smallOnPhone: {
    justifyContent: 'space-between',
    columnGap: 26,
  },
  others: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 24,
    borderTopWidth: 1,
  },
  otherNamed: {
    alignItems: 'center',
    gap: 8,
    maxWidth: 72,
  },
})
