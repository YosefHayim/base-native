import { Button } from 'base-native/button'
import {
  type ColorMode,
  type Corners,
  createTheme,
  type Density,
  type Theme,
} from 'base-native/theme'
import {
  prepareLooks,
  ThemeProvider,
  useLooks,
} from 'base-native/theme-provider'
import { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/theme-board.json'
import { DeliveryForm } from '@/pages/delivery-form'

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

export function ThemeBoard() {
  const [brand, setBrand] = useState(BLACK_BRAND)
  const [corners, setCorners] = useState<Corners>('soft')
  const [density, setDensity] = useState<Density>('regular')
  const [colorMode, setColorMode] = useState<ColorMode>('system')

  const chosenTheme = useMemo(
    function createChosenTheme() {
      if (brand == BLACK_BRAND) {
        return createTheme({ corners, density })
      }

      return createTheme({ brand, corners, density })
    },
    [brand, corners, density],
  )

  return (
    <ThemeProvider colorMode={colorMode} theme={chosenTheme}>
      <ThemedPage>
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
      </ThemedPage>
    </ThemeProvider>
  )
}

function ThemedPage({ children }: { children: React.ReactNode }) {
  const looks = useLooks(describeLooks)

  return (
    <ScrollView contentContainerStyle={looks.column} style={looks.page}>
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
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.row}>
      <Text style={looks.rowTitle}>{title}</Text>

      {choices.map(function showChoice(choice) {
        function handlePress() {
          onChoose(choice.id)
        }

        return (
          <Button
            entrance="none"
            key={choice.id}
            label={choice.name}
            size="small"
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    page: {
      flex: 1,
      width: '100%',
      backgroundColor: theme.background,
    },
    column: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: theme.dialogPadding,
      paddingVertical: theme.dialogPadding,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.captionGap,
      paddingVertical: theme.captionGap,
    },
    rowTitle: {
      width: 72,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
  })

  return looks
}

prepareLooks(describeLooks)
