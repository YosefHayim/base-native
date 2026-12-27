import { StyleSheet, View } from 'react-native'

import { AnimalDrawing } from './avatar-animals'
import { CharacterDrawing } from './avatar-characters'
import { pickAvatarColors } from './avatar-drawing-colors'
import { FormsDrawing } from './avatar-forms'
import { SignalDrawing } from './avatar-signals'
import { WorldDrawing } from './avatar-worlds'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'

export const avatarDrawings = [
  'characters',
  'animals',
  'forms',
  'worlds',
  'signals',
] as const

export type AvatarDrawingFamily = (typeof avatarDrawings)[number]

interface AvatarDrawingProps {
  personName: string
  family: AvatarDrawingFamily
  blinks: boolean
}

// Only decoration. Whoever shows it says the person's name.
export function AvatarDrawing({
  personName,
  family,
  blinks,
}: AvatarDrawingProps) {
  const looks = useLooks(describeLooks)

  return (
    <View aria-hidden pointerEvents="none" style={looks.whole}>
      <FamilyDrawing blinks={blinks} family={family} personName={personName} />
      <View style={[looks.whole, looks.pageVeil]} />
      <View style={[looks.whole, looks.brandVeil]} />
    </View>
  )
}

function FamilyDrawing({ personName, family, blinks }: AvatarDrawingProps) {
  const colors = pickAvatarColors(personName)

  switch (family) {
    case 'characters':
      return (
        <CharacterDrawing
          blinks={blinks}
          colors={colors}
          personName={personName}
        />
      )

    case 'animals':
      return (
        <AnimalDrawing
          blinks={blinks}
          colors={colors}
          personName={personName}
        />
      )

    case 'forms':
      return <FormsDrawing colors={colors} personName={personName} />

    case 'worlds':
      return <WorldDrawing colors={colors} personName={personName} />

    case 'signals':
      return <SignalDrawing colors={colors} personName={personName} />
  }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    whole: {
      ...StyleSheet.absoluteFill,
    },
    // Keeps a light drawing from shining on a dark page.
    pageVeil: {
      backgroundColor: design.background,
      opacity: 0.12,
    },
    brandVeil: {
      backgroundColor: design.primary,
      opacity: 0.06,
    },
  })

  return looks
}

prepareLooks(describeLooks)
