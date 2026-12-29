import { StyleSheet, View } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Text } from '../words-and-labels/text'
import type { GuideSize, SizeUnit } from './size-guide-rules'
import type { SizeGuideWords } from './size-guide-words'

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
  const looks = useLooks(describeLooks)
  let unitLabel = words.showCentimeters

  if (wantedUnit == 'in') {
    unitLabel = words.showInches
  }

  return (
    <View style={looks.panel}>
      <CrossFade name={name}>
        <View style={looks.answer}>
          <View style={looks.sentences}>
            <Text style={looks.title}>{title}</Text>
            <Text style={looks.line}>{line}</Text>
          </View>

          {suggestedSizes.length > 0 && (
            <View style={looks.buttons}>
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
            <View style={looks.buttons}>
              <Button
                entrance="none"
                icon={
                  <Icon
                    color={design.primaryForeground}
                    height={16}
                    name="refresh"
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
        icon={
          <Icon color={design.foreground} height={16} name="check" width={16} />
        }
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
