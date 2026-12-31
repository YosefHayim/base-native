import { StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CheckIcon } from '../../icons/single/check-glyph'
import { RefreshIcon } from '../../icons/single/refresh-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Text } from '../../words-and-labels/text/text'
import type { GuideSize, SizeUnit } from './rules'
import type { SizeGuideWords } from './words'

interface SizeAnswerProps {
  title: string
  line: string
  // Another name means another answer, and only then it fades.
  name: string
  suggestedSizes: readonly GuideSize[]
  chosenId: string | null
  // Set when the number only makes sense in the other unit.
  wantedUnit: SizeUnit | null
  words: SizeGuideWords
  onChooseSize: (sizeId: string) => void
  onTakeUnit: () => void
}

export function SizeAnswer({
  title,
  line,
  name,
  suggestedSizes,
  chosenId,
  wantedUnit,
  words,
  onChooseSize,
  onTakeUnit,
}: SizeAnswerProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  let unitLabel = words.showCentimeters

  if (wantedUnit == 'in') {
    unitLabel = words.showInches
  }

  return (
    <View style={styles.panel}>
      <CrossFade name={name}>
        <View style={styles.answer}>
          <View style={styles.sentences}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.line}>{line}</Text>
          </View>

          {suggestedSizes.length > 0 && (
            <View style={styles.buttons}>
              {suggestedSizes.map(function offerSize(size) {
                return (
                  <SizeButton
                    isChosen={size.id == chosenId}
                    isOneOfTwo={suggestedSizes.length > 1}
                    key={size.id}
                    size={size}
                    words={words}
                    onChoose={onChooseSize}
                  />
                )
              })}
            </View>
          )}

          {wantedUnit != null && (
            <View style={styles.buttons}>
              <Button
                entrance="none"
                icon={
                  <RefreshIcon
                    color={design.primaryForeground}
                    height={16}
                    width={16}
                  />
                }
                label={unitLabel}
                size="sm"
                onPress={onTakeUnit}
              />
            </View>
          )}
        </View>
      </CrossFade>
    </View>
  )
}

interface SizeButtonProps {
  size: GuideSize
  isChosen: boolean
  isOneOfTwo: boolean
  words: SizeGuideWords
  onChoose: (sizeId: string) => void
}

function SizeButton({
  size,
  isChosen,
  isOneOfTwo,
  words,
  onChoose,
}: SizeButtonProps) {
  const design = useDesign()
  let variant: 'primary' | 'outline' = 'primary'

  // Neither of two sizes is the better one, so neither button is louder.
  if (isOneOfTwo) {
    variant = 'outline'
  }

  function chooseSize() {
    onChoose(size.id)
  }

  if (size.disabled) {
    return (
      <Button
        disabled
        entrance="none"
        label={words.notAvailable.replaceAll('{size}', size.label)}
        size="sm"
      />
    )
  }

  if (isChosen) {
    return (
      <Button
        entrance="none"
        icon={<CheckIcon color={design.foreground} height={16} width={16} />}
        label={words.chosen.replaceAll('{size}', size.label)}
        size="sm"
        variant="outline"
        onPress={chooseSize}
      />
    )
  }

  return (
    <Button
      entrance="none"
      label={words.choose.replaceAll('{size}', size.label)}
      size="sm"
      variant={variant}
      onPress={chooseSize}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    panel: {
      padding: 16,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    // Two lines and a button, so the table below stays where it is.
    answer: {
      minHeight: 118,
      justifyContent: 'space-between',
      gap: 14,
    },
    sentences: {
      gap: 4,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    line: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.45,
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
