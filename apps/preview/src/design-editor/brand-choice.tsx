import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/design-editor.json'
import { docsColors } from '@/docs/theme/docs-colors'

import { canStillBecomeBrand, readBrand } from './brand-text'

interface BrandChoiceProps {
  brand: string | null
  isShort: boolean
  onChoose: (brand: string | null) => void
}

interface SwatchProps {
  name: string
  color: string | null
  isChosen: boolean
  onChoose: (brand: string | null) => void
}

// Letters that are not a color yet stay in the field, and the design stays.
interface UnfinishedBrand {
  typedText: string
  brandBefore: string | null
}

export function BrandChoice({ brand, isShort, onChoose }: BrandChoiceProps) {
  const styles = useStyles(createStyles)
  const [unfinished, setUnfinished] = useState<UnfinishedBrand | null>(null)

  const fieldText = readFieldText(brand, unfinished)
  const isUnreadable = canStillBecomeBrand(fieldText) == false

  function handleSwatchChoose(chosenBrand: string | null) {
    setUnfinished(null)
    onChoose(chosenBrand)
  }

  function handleType(typedText: string) {
    const typedBrand = readBrand(typedText)

    if (typedBrand == null) {
      setUnfinished({ typedText, brandBefore: brand })

      return
    }

    setUnfinished(null)
    onChoose(typedBrand)
  }

  return (
    <View style={[styles.choice, isShort && styles.shortChoice]}>
      <View aria-label={copy.colorTitle} role="group" style={styles.swatches}>
        <Swatch
          color={null}
          isChosen={brand == null}
          name={copy.blackAndWhite}
          onChoose={handleSwatchChoose}
        />

        {copy.brands.map(function showBrand(preset) {
          return (
            <Swatch
              color={preset.color}
              isChosen={brand == preset.color}
              key={preset.color}
              name={preset.name}
              onChoose={handleSwatchChoose}
            />
          )
        })}
      </View>

      <View style={[styles.field, isShort && styles.shortField]}>
        <TextField
          entrance="none"
          invalid={isUnreadable}
          label={readFieldLabel(isShort)}
          placeholder={copy.ownColorHint}
          value={fieldText}
          onChangeText={handleType}
        />

        {isUnreadable && (
          <Text accessibilityLiveRegion="polite" style={styles.problem}>
            {copy.ownColorProblem}
          </Text>
        )}
      </View>
    </View>
  )
}

function Swatch({ name, color, isChosen, onChoose }: SwatchProps) {
  const styles = useStyles(createStyles)

  function handlePress() {
    onChoose(color)
  }

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={[styles.swatch, isChosen && styles.chosenSwatch]}
      onPress={handlePress}
    >
      <View
        style={[styles.paint, color != null && { backgroundColor: color }]}
      />
    </Pressable>
  )
}

function readFieldText(
  brand: string | null,
  unfinished: UnfinishedBrand | null,
) {
  if (unfinished != null && unfinished.brandBefore == brand) {
    return unfinished.typedText
  }

  if (brand == null) {
    return ''
  }

  return brand
}

function readFieldLabel(isShort: boolean) {
  if (isShort) {
    return copy.ownColorShortLabel
  }

  return copy.ownColorLabel
}

const SWATCH_SIDE = 28
const PAINT_SIDE = 20
const SWATCHES_WIDTH = 208

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    choice: {
      gap: 14,
    },
    shortChoice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    swatches: {
      width: SWATCHES_WIDTH,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    swatch: {
      width: SWATCH_SIDE,
      height: SWATCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: design.transparent,
      borderRadius: SWATCH_SIDE / 2,
    },
    chosenSwatch: {
      borderColor: design.foreground,
    },
    paint: {
      width: PAINT_SIDE,
      height: PAINT_SIDE,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: PAINT_SIDE / 2,
      backgroundColor: design.foreground,
    },
    field: {
      flex: 1,
      minWidth: 0,
    },
    shortField: {
      maxWidth: 180,
    },
    problem: {
      position: 'absolute',
      top: '100%',
      marginTop: 4,
      color: design.destructiveInk,
      fontSize: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
