import { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  type ColorMode,
  type Corners,
  createDesign,
  type Density,
  type Design,
} from 'touchmade/design'
import {
  DesignProvider,
  prepareStyles,
  useStyles,
} from 'touchmade/design-provider'

import copy from '@/copy/design-board.json'
import { DeliveryForm } from '@/pages/flows/delivery-form'

interface Choice<Id> {
  id: Id
  name: string
}

interface ChoiceRowProps<Id> {
  title: string
  choices: readonly Choice<Id>[]
  chosenId: Id
  onChoose: (id: Id) => void
}

const BLACK_BRAND = '#000000'

export function DesignBoard() {
  const [brand, setBrand] = useState(BLACK_BRAND)
  const [corners, setCorners] = useState<Corners>('soft')
  const [density, setDensity] = useState<Density>('regular')
  const [colorMode, setColorMode] = useState<ColorMode>('system')

  const chosenDesign = useMemo(
    function createChosenDesign() {
      if (brand == BLACK_BRAND) {
        return createDesign({ corners, density })
      }

      return createDesign({ brand, corners, density })
    },
    [brand, corners, density],
  )

  return (
    <DesignProvider colorMode={colorMode} design={chosenDesign}>
      <BoardPage>
        <View>
          <ChoiceRow
            choices={BRANDS}
            chosenId={brand}
            title={copy.brandTitle}
            onChoose={setBrand}
          />
          <ChoiceRow
            choices={CORNERS}
            chosenId={corners}
            title={copy.cornersTitle}
            onChoose={setCorners}
          />
          <ChoiceRow
            choices={DENSITIES}
            chosenId={density}
            title={copy.densityTitle}
            onChoose={setDensity}
          />
          <ChoiceRow
            choices={COLOR_MODES}
            chosenId={colorMode}
            title={copy.colorModeTitle}
            onChoose={setColorMode}
          />
        </View>

        <DeliveryForm />
      </BoardPage>
    </DesignProvider>
  )
}

function BoardPage({ children }: { children: React.ReactNode }) {
  const styles = useStyles(createStyles)

  return (
    <ScrollView contentContainerStyle={styles.column} style={styles.page}>
      {children}
    </ScrollView>
  )
}

function ChoiceRow<Id extends string>({
  title,
  choices,
  chosenId,
  onChoose,
}: ChoiceRowProps<Id>) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.row}>
      <Text style={styles.rowTitle}>{title}</Text>

      {choices.map(function showChoice(choice) {
        function handlePress() {
          onChoose(choice.id)
        }

        return (
          <Button
            entrance="none"
            key={choice.id}
            label={choice.name}
            size="sm"
            variant={pickChoiceVariant(choice.id == chosenId)}
            onPress={handlePress}
          />
        )
      })}
    </View>
  )
}

function pickChoiceVariant(isChosen: boolean) {
  if (isChosen) {
    return 'primary'
  }

  return 'outline'
}

const BRANDS: readonly Choice<string>[] = [
  { id: BLACK_BRAND, name: copy.blackBrand },
  { id: '#2563eb', name: copy.blueBrand },
  { id: '#fde047', name: copy.yellowBrand },
  { id: '#9f1239', name: copy.wineBrand },
]

const CORNERS: readonly Choice<Corners>[] = [
  { id: 'square', name: copy.squareCorners },
  { id: 'soft', name: copy.softCorners },
  { id: 'round', name: copy.roundCorners },
]

const DENSITIES: readonly Choice<Density>[] = [
  { id: 'compact', name: copy.compactDensity },
  { id: 'regular', name: copy.regularDensity },
  { id: 'roomy', name: copy.roomyDensity },
]

const COLOR_MODES: readonly Choice<ColorMode>[] = [
  { id: 'system', name: copy.systemMode },
  { id: 'light', name: copy.lightMode },
  { id: 'dark', name: copy.darkMode },
]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    page: {
      flex: 1,
      width: '100%',
      backgroundColor: design.background,
    },
    column: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: design.dialogPadding,
      paddingVertical: design.dialogPadding,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.captionGap,
      paddingVertical: design.captionGap,
    },
    rowTitle: {
      width: 72,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
