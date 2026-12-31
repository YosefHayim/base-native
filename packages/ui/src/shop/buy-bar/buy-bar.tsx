import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Icon, type IconName } from '../../icons/icon/icon'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Stepper } from '../../navigation/stepper/stepper'
import { ScreenButton } from '../../screens/screen-button'
import { Text } from '../../words-and-labels/text/text'
import { BuyBarFrame, type BuyBarProps, useBuyBar } from './parts'

export type { BuyBarWords } from './parts'

export function BuyBar(settings: BuyBarProps) {
  const styles = useStyles(createStyles)
  const bar = useBuyBar(settings)

  return (
    <BuyBarFrame
      barStyle={styles.bar}
      bottomInset={settings.bottomInset}
      entrance={settings.entrance}
      padding={BAR_PADDING}
      spokenNews={bar.spokenNews}
      style={[styles.whole, settings.style]}
    >
      <View style={styles.inside}>
        <View style={styles.priceAndAmount}>
          <View style={styles.prices}>
            <View style={styles.priceLine}>
              <MovingNumber
                style={[styles.price, bar.isOpen == false && styles.quietPrice]}
              >
                {bar.total}
              </MovingNumber>

              {bar.oldPrice != null && (
                <Text {...bar.oldPrice} style={styles.oldPrice} />
              )}
            </View>

            <Text style={[styles.caption, bar.hasFailed && styles.problem]}>
              {bar.caption}
            </Text>
          </View>

          {bar.isOpen && <Stepper {...bar.stepper} entrance="none" />}
        </View>

        <View style={styles.button}>
          <ScreenButton
            {...bar.button}
            sign={
              <ButtonSign isQuiet={bar.isQuietButton} name={bar.buttonSign} />
            }
            variant={pickVariant(bar.isQuietButton)}
          />
        </View>
      </View>
    </BuyBarFrame>
  )
}

interface ButtonSignProps {
  name: IconName
  isQuiet: boolean
}

function ButtonSign({ name, isQuiet }: ButtonSignProps) {
  if (isQuiet) {
    return <Icon color="foreground" height={18} name={name} width={18} />
  }

  return <Icon color="primaryForeground" height={18} name={name} width={18} />
}

function pickVariant(isQuiet: boolean): 'main' | 'outline' {
  if (isQuiet) {
    return 'outline'
  }

  return 'main'
}

const BAR_PADDING = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    bar: {
      paddingTop: BAR_PADDING,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    // The button goes under the price where the two don't fit beside each other.
    inside: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 20,
      rowGap: 12,
    },
    priceAndAmount: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 280,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    prices: {
      flex: 1,
    },
    priceLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: 8,
    },
    // As high as the buttons beside it, so all of them share one middle.
    price: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: design.controlHeight,
    },
    quietPrice: {
      color: design.mutedForeground,
    },
    oldPrice: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textDecorationLine: 'line-through',
    },
    caption: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    problem: {
      color: design.destructiveInk,
    },
    button: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 240,
    },
  })

  return styles
}

prepareStyles(createStyles)
