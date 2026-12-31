import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { BrandIcon } from '../icons/brand-icon/brand-icon'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { Text } from '../words-and-labels/text/text'
import {
  type MobileAppStore,
  type MobileAppStoreSize,
  readStoreBrand,
  readStoreButtonMetrics,
  readStoreWords,
} from './mobile-app-store-registry'

export {
  type MobileAppStore,
  type MobileAppStoreSize,
  readStoreButtonMetrics,
} from './mobile-app-store-registry'

export type MobileAppStoreVariant = 'default' | 'outline'

interface StorePalette {
  border: string
  ink: string
  plate: string
}

interface MobileAppStoreButtonProps {
  store: MobileAppStore
  // Without these it says in English what the store writes on its own badge.
  eyebrow?: string
  storeName?: string
  onPress?: () => void
  variant?: MobileAppStoreVariant
  size?: MobileAppStoreSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface StoreMarkProps {
  store: MobileAppStore
  ink: string
  side: number
}

// As close to the badge of the store as a drawn control can be. It keeps its
// colors and corners in every design, because the stores don't let them change.
export function MobileAppStoreButton({
  store,
  eyebrow = readStoreWords(store).eyebrow,
  storeName = readStoreWords(store).storeName,
  onPress,
  variant = 'default',
  size = 'md',
  style,
  entrance,
}: MobileAppStoreButtonProps) {
  const metrics = readStoreButtonMetrics(size)
  const palette = readStoreButtonPalette(variant)
  const name = `${eyebrow} ${storeName}`

  const plateLook = [
    styles.plate,
    {
      minHeight: metrics.height,
      gap: metrics.gap,
      paddingHorizontal: metrics.paddingHorizontal,
      borderColor: palette.border,
      borderRadius: metrics.corner,
      backgroundColor: palette.plate,
    },
  ]

  const face = (
    <>
      <StoreMark ink={palette.ink} side={metrics.markSide} store={store} />

      <View style={styles.words}>
        <Text
          style={{
            color: palette.ink,
            fontSize: metrics.eyebrowSize,
            lineHeight: metrics.eyebrowLineHeight,
          }}
        >
          {eyebrow}
        </Text>
        <Text
          style={[
            styles.storeName,
            {
              color: palette.ink,
              fontSize: metrics.storeNameSize,
              lineHeight: metrics.storeNameLineHeight,
            },
          ]}
        >
          {storeName}
        </Text>
      </View>
    </>
  )

  function pickPlateLook({ pressed }: PressableStateCallbackType) {
    return [plateLook, pressed && styles.pressed]
  }

  if (onPress == null) {
    return (
      <Entrance preset={entrance} style={[styles.place, style]}>
        <View
          accessibilityLabel={name}
          accessibilityRole="image"
          accessible={true}
          style={plateLook}
        >
          {face}
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.place, style]}>
      <Pressable
        accessibilityLabel={name}
        accessibilityRole="link"
        hitSlop={readTouchMargin(metrics.height)}
        onPress={onPress}
        style={pickPlateLook}
      >
        {face}
      </Pressable>
    </Entrance>
  )
}

function StoreMark({ store, ink, side }: StoreMarkProps) {
  const brand = readStoreBrand(store)

  // Apple's logo is black or white, and the others have colors of their own.
  if (store == 'apple-app-store') {
    return <BrandIcon color={ink} height={side} name={brand} width={side} />
  }

  return <BrandIcon height={side} name={brand} width={side} />
}

export function readStoreButtonPalette(
  variant: MobileAppStoreVariant,
): StorePalette {
  switch (variant) {
    case 'default':
      return { border: BADGE_GRAY, ink: WHITE, plate: BLACK }

    case 'outline':
      return { border: BLACK, ink: BLACK, plate: WHITE }
  }
}

function readTouchMargin(height: number): number {
  const missingHeight = TOUCH_SIDE - height

  return Math.max(missingHeight / 2, 0)
}

const BLACK = '#000000'
const WHITE = '#ffffff'

// The thin line around the black badges, which shows them on a black page.
const BADGE_GRAY = '#a6a6a6'

const styles = StyleSheet.create({
  place: {
    maxWidth: '100%',
  },
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  words: {
    flexShrink: 1,
    alignItems: 'flex-start',
  },
  storeName: {
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
