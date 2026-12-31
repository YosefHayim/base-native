import { StyleSheet, View } from 'react-native'

import { type Choice, ChoiceCardGroup } from '../choices/choice-card'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { GuideButton } from './product-options-guide'
import {
  describeShownValue,
  type ProductOption,
  type ProductOptionsProps,
  pickLayout,
  useProductOptions,
  writeChoiceCard,
} from './product-options-parts'
import type { ValueState } from './product-options-rules'
import { ChoiceStatus } from './product-options-status'
import { ValueRows } from './product-options-values'
import type { ProductOptionsWords } from './product-options-words'

export type { ProductGuide, ProductGuideRow } from './product-options-guide'
export type {
  ProductOption,
  ProductOptionLayout,
  ProductValue,
} from './product-options-parts'
export type { ProductChoice, ProductVariant } from './product-options-rules'

export function ProductOptions(settings: ProductOptionsProps) {
  const styles = useStyles(createStyles)
  const product = useProductOptions(settings)
  const { pictured } = product

  return (
    <Entrance
      preset={settings.entrance}
      style={[styles.outside, settings.style]}
    >
      {pictured != null && (
        <CrossFade milliseconds={240} name={pictured.id}>
          {pictured.picture}
        </CrossFade>
      )}

      <View>
        {settings.options.map(function drawOption(option) {
          return <OptionGroup key={option.id} {...product.readGroup(option)} />
        })}
      </View>

      <ChoiceStatus {...product.status} />
    </Entrance>
  )
}

interface OptionGroupProps {
  option: ProductOption
  chosenId: string | null
  words: ProductOptionsWords
  readState: (valueId: string) => ValueState
  writeDifference: (valueId: string) => string | undefined
  onChoose: (valueId: string) => void
}

function OptionGroup({
  option,
  chosenId,
  words,
  readState,
  writeDifference,
  onChoose,
}: OptionGroupProps) {
  const styles = useStyles(createStyles)
  const { label, values, guide } = option
  const layout = pickLayout(option)

  const chosenValue = values.find(function isChosen(value) {
    return value.id == chosenId
  })

  return (
    <View>
      <View style={styles.heading}>
        <Text numberOfLines={1} style={styles.label}>
          {label}
          {chosenValue != null && (
            <Text style={styles.chosenName}>{`  ${chosenValue.label}`}</Text>
          )}
        </Text>

        {guide != null && (
          <GuideButton
            chosenId={chosenId}
            guide={guide}
            label={words.sizeHelp}
            onChoose={onChoose}
          />
        )}
      </View>

      {layout == 'cards' && (
        <ChoiceCardGroup
          choices={values.map(function writeCard(value): Choice {
            return writeChoiceCard({
              value,
              words,
              state: readState(value.id),
              difference: writeDifference(value.id),
            })
          })}
          label={label}
          value={chosenId ?? ''}
          onValueChange={onChoose}
        />
      )}

      {layout != 'cards' && (
        <ValueRows
          chosenId={chosenId}
          label={label}
          layout={layout}
          values={values.map(function describeValue(value) {
            const state = readState(value.id)

            return describeShownValue({ value, state, words })
          })}
          onChoose={onChoose}
        />
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 16,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 44,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    chosenName: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
  })

  return styles
}

prepareStyles(createStyles)
