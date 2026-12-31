import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native'

import { Button } from '../../buttons/button/button'
import { drawInsideRing } from '../../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { ChevronLeftIcon } from '../../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../../icons/single/chevron-right-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { NAME_PADDING, type PlacedPart } from './areas'
import {
  listTiles,
  readNameFit,
  TreemapPartPress,
  type TreemapProps,
  type TreemapState,
  TreemapTiles,
  useTreemap,
  writeShare,
} from './parts'

export type { TreemapPart } from './areas'
export type { TreemapWords } from './words'

const MAP_HEIGHT = 264
// How strong the colour of an area is, plain and chosen.
const COLOR_STRENGTH = 0.3
const CHOSEN_COLOR_STRENGTH = 0.52
const ACCENT_STRENGTH = 0.1
const CHOSEN_ACCENT_STRENGTH = 0.22
const INNER_LINE_STRENGTH = 0.7
const BACK_ICON_SIZE = 18

export function Treemap(settings: TreemapProps) {
  const styles = useStyles(createStyles)
  const { heading, map } = useTreemap(settings, MAP_HEIGHT)

  return (
    <Entrance
      preset={settings.entrance}
      style={[styles.outside, settings.style]}
    >
      <View style={styles.header}>
        <View ref={heading} style={styles.heading} tabIndex={-1}>
          <Text numberOfLines={1} style={styles.headingName}>
            {map.headingName}
          </Text>
          <Text numberOfLines={1} style={styles.headingAmount}>
            {map.headingAmount}
          </Text>
        </View>

        {map.isOpened && <BackButton map={map} />}
      </View>

      <Announcement words={map.openedWords} />

      <View
        accessibilityLabel={map.openName}
        onLayout={map.measureWidth}
        role="group"
        style={styles.map}
      >
        {map.placedParts.length == 0 && (
          <Text style={styles.quiet}>{map.words.empty}</Text>
        )}

        {map.placedParts.length > 0 && <Areas map={map} />}
      </View>

      <CrossFade name={map.openName}>
        {map.smallParts.length > 0 && (
          <View style={styles.small}>
            <Text style={styles.quiet}>{map.words.tooSmall}</Text>

            <View style={styles.smallNames}>
              {map.smallParts.map(function showSmallPart(placedPart) {
                return (
                  <SmallPart
                    key={placedPart.part.name}
                    map={map}
                    placedPart={placedPart}
                  />
                )
              })}
            </View>
          </View>
        )}
      </CrossFade>
    </Entrance>
  )
}

function BackButton({ map }: { map: TreemapState }) {
  let arrow = <ChevronLeftIcon height={BACK_ICON_SIZE} width={BACK_ICON_SIZE} />

  if (map.isRightToLeft) {
    arrow = <ChevronRightIcon height={BACK_ICON_SIZE} width={BACK_ICON_SIZE} />
  }

  return (
    <Button
      entrance="none"
      icon={arrow}
      label={`${map.words.back}, ${map.backName}`}
      onPress={map.goBack}
      size="icon"
      style={BACK_BUTTON}
      variant="secondary"
    />
  )
}

const BACK_BUTTON: ViewStyle = { width: 44, height: 44 }

// The drawn areas, with a named button over each.
function Areas({ map }: { map: TreemapState }) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const tiles = listTiles(map, design.primaryInk)

  function pickStrength(color: string, isChosen: boolean) {
    const isAccent = color == design.primaryInk

    if (isAccent && isChosen) {
      return CHOSEN_ACCENT_STRENGTH
    }

    if (isAccent) {
      return ACCENT_STRENGTH
    }

    if (isChosen) {
      return CHOSEN_COLOR_STRENGTH
    }

    return COLOR_STRENGTH
  }

  return (
    <>
      <TreemapTiles
        lineColor={design.background}
        lineStrength={INNER_LINE_STRENGTH}
        map={map}
        mirroredStyle={styles.mirrored}
        pickStrength={pickStrength}
        tiles={tiles}
      />

      {map.placedParts.map(function showPart(placedPart) {
        const { part, amount } = placedPart
        const ownTile = tiles.find(function isItsTile(tile) {
          return tile.depthBelowView == 1 && tile.name == part.name
        })
        const color = ownTile?.color ?? design.primaryInk
        const fit = readNameFit(placedPart, map.formatValue)
        const wash = {
          backgroundColor: color,
          opacity: pickStrength(color, part.name == map.chosenName),
        }

        return (
          <TreemapPartPress
            key={part.name}
            map={map}
            movingStyle={styles.unseen}
            placedPart={placedPart}
            style={styles.part}
          >
            {fit != 'none' && (
              <View style={styles.nameCover}>
                <View style={[StyleSheet.absoluteFill, wash]} />
                <Text numberOfLines={1} style={styles.partName}>
                  {part.name}
                </Text>
                {fit == 'nameAndAmount' && (
                  <Text numberOfLines={1} style={styles.partAmount}>
                    {map.formatValue(amount)}
                  </Text>
                )}
              </View>
            )}
          </TreemapPartPress>
        )
      })}
    </>
  )
}

// The same as its area, but large enough to be read and pressed.
function SmallPart({
  map,
  placedPart,
}: {
  map: TreemapState
  placedPart: PlacedPart
}) {
  const styles = useStyles(createStyles)
  const { part, amount, share } = placedPart

  return (
    <Pressable
      onPress={function openPart() {
        map.pressPart(part)
      }}
      role="button"
      style={styles.smallPart}
    >
      <Text style={styles.partName}>{part.name}</Text>
      <Text style={styles.partAmount}>
        {`${map.formatValue(amount)}, ${writeShare(share)}`}
      </Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: design.actionGap,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 48,
      gap: design.dialogGap,
    },
    heading: {
      flexShrink: 1,
      gap: 1,
      borderRadius: design.radiusMedium,
    },
    headingName: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    headingAmount: {
      color: design.foreground,
      fontSize: design.titleSize + 2,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.3,
    },
    map: {
      width: '100%',
      height: MAP_HEIGHT,
      overflow: 'hidden',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
    part: {
      position: 'absolute',
      alignItems: 'flex-start',
      padding: NAME_PADDING,
      borderRadius: 7,
      ...drawInsideRing(7),
    },
    unseen: {
      opacity: 0,
    },
    // Hides the fine lines behind the name. With the same wash on top it looks
    // like the area itself.
    nameCover: {
      // Under the ring of the part, which would be hidden otherwise.
      zIndex: -1,
      maxWidth: '100%',
      marginTop: 3 - NAME_PADDING,
      paddingTop: NAME_PADDING - 3,
      backgroundColor: design.background,
    },
    partName: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
    partAmount: {
      color: design.foreground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    small: {
      paddingTop: design.captionGap,
    },
    smallNames: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
    },
    smallPart: {
      minHeight: 44,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
  })

  return styles
}

prepareStyles(createStyles)
