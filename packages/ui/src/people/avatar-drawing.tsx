import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { AnimalDrawing } from './avatar-animals'
import { pickAvatarColors } from './avatar-drawing-colors'
import { FormsDrawing } from './avatar-forms'
import { SignalDrawing } from './avatar-signals'
import { WorldDrawing } from './avatar-worlds'
import type { DrawnPerson } from './people-description'
import type { PeopleLook } from './people-look'
import { PersonDrawing } from './person-drawing'

export const avatarDrawings = [
  'people',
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
  // How wide it is on the screen, in points.
  size: number
  person?: Partial<DrawnPerson> | undefined
  people?: PeopleLook | undefined
}

// Only decoration. Whoever shows it says the person's name.
export function AvatarDrawing({
  personName,
  family,
  blinks,
  size,
  person,
  people,
}: AvatarDrawingProps) {
  const styles = useStyles(createStyles)

  // People bring their own light, and a veil would take it away.
  if (family == 'people') {
    return (
      <PersonDrawing
        blinks={blinks}
        name={personName}
        people={people}
        person={person}
        size={size}
      />
    )
  }

  return (
    <View aria-hidden pointerEvents="none" style={styles.whole}>
      <FamilyDrawing blinks={blinks} family={family} personName={personName} />
      <View style={[styles.whole, styles.pageVeil]} />
      <View style={[styles.whole, styles.brandVeil]} />
    </View>
  )
}

interface FamilyDrawingProps {
  personName: string
  family: Exclude<AvatarDrawingFamily, 'people'>
  blinks: boolean
}

function FamilyDrawing({ personName, family, blinks }: FamilyDrawingProps) {
  const colors = pickAvatarColors(personName)

  switch (family) {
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
