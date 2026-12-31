import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { drawInsideRing } from '../../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { CloseIcon } from '../../icons/single/close-glyph'
import { PlusIcon } from '../../icons/single/plus-glyph'
import { Picture } from '../../media/picture/picture'
import { Text } from '../../words-and-labels/text/text'
import {
  type SortableGridAddFaceProps,
  SortableGridBox,
  type SortableGridItem,
  type SortableGridItemFaceProps,
  type SortableGridProps,
} from './parts'

export type {
  GridPlace,
  SortableGridCover,
  SortableGridItem,
  SortableGridWords,
} from './parts'

export function SortableGrid<Item extends SortableGridItem>(
  settings: SortableGridProps<Item>,
) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  function renderCoverBadge(words: string) {
    return (
      <View style={styles.cover}>
        <Text style={styles.coverWords}>{words}</Text>
      </View>
    )
  }

  return (
    <SortableGridBox
      {...settings}
      ItemFace={ItemFace}
      AddFace={AddFace}
      renderCoverBadge={renderCoverBadge}
      removeSign={
        <View style={styles.removeSign}>
          <CloseIcon
            color={design.viewerInk}
            height={REMOVE_ICON_SIZE}
            strokeWidth={2.4}
            width={REMOVE_ICON_SIZE}
          />
        </View>
      }
      outsideStyle={styles.outside}
      disabledStyle={styles.disabled}
      slotStyle={styles.slot}
    />
  )
}

// What is on a tile when the app doesn't draw it. The tile says the label, so
// the photo has none.
function ItemFace({ item }: SortableGridItemFaceProps) {
  const styles = useStyles(createStyles)

  if (item.address != null) {
    return (
      <Picture
        entrance="none"
        label=""
        source={{ uri: item.address }}
        style={styles.photo}
      />
    )
  }

  return (
    <View style={styles.itemWords}>
      <Text numberOfLines={2} style={styles.itemLabel}>
        {item.label}
      </Text>
    </View>
  )
}

// The tile that adds another one.
function AddFace({
  label,
  spokenName,
  countLine,
  onPress,
}: SortableGridAddFaceProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.addFace, pressed && styles.addPressed]
  }

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      onPress={onPress}
      style={pickLook}
    >
      <PlusIcon
        color={design.foreground}
        height={ADD_ICON_SIZE}
        width={ADD_ICON_SIZE}
      />
      <Text numberOfLines={1} style={styles.addLabel}>
        {label}
      </Text>
      {countLine != null && (
        <Text numberOfLines={1} style={styles.addCount}>
          {countLine}
        </Text>
      )}
    </Pressable>
  )
}

const ADD_ICON_SIZE = 20
const REMOVE_ICON_SIZE = 12
const REMOVE_SIGN_SIZE = 24
// Reads on every photo, light or dark, in light and in dark.
const ON_PHOTO = 'rgba(12, 12, 14, 0.62)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    photo: {
      height: '100%',
      borderRadius: 0,
    },
    itemWords: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 8,
      backgroundColor: design.secondary,
    },
    itemLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
    },
    cover: {
      position: 'absolute',
      bottom: 8,
      start: 8,
      paddingVertical: 3,
      paddingHorizontal: 8,
      borderRadius: 999,
      backgroundColor: ON_PHOTO,
      pointerEvents: 'none',
    },
    coverWords: {
      color: design.viewerInk,
      fontSize: 12,
      fontWeight: '600',
      lineHeight: 16,
    },
    removeSign: {
      width: REMOVE_SIGN_SIZE,
      height: REMOVE_SIGN_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: REMOVE_SIGN_SIZE / 2,
      backgroundColor: ON_PHOTO,
    },
    // The room the others leave for the carried one.
    slot: {
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    addFace: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: design.switchTrack,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusLarge),
    },
    addPressed: {
      backgroundColor: design.secondary,
    },
    addLabel: {
      marginTop: 4,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    addCount: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
  })

  return styles
}

prepareStyles(createStyles)
