import { type Ref, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useDesign, useLooks } from 'touchmade/design-provider'
import { type EntrancePreset, entrancePresets } from 'touchmade/entrance'

import { docsColors } from '@/docs/theme/docs-colors'
import { EntranceSign } from './entrance-signs'

type TileSize = 'sm' | 'lg'

interface EntranceTilesProps {
  label: string
  chosenPreset: EntrancePreset | undefined
  size: TileSize
  // Also runs when the chosen tile is pressed again.
  onPress: (preset: EntrancePreset) => void
}

interface EntranceTileProps {
  preset: EntrancePreset
  size: TileSize
  isChosen: boolean
  isReachedByTab: boolean
  onPress: (preset: EntrancePreset) => void
  ref: Ref<ViewInstance>
}

export function EntranceTiles({
  label,
  chosenPreset,
  size,
  onPress,
}: EntranceTilesProps) {
  const looks = useLooks(describeLooks)
  const tiles = useRef(new Map<EntrancePreset, ViewInstance>())
  const presetReachedByTab = chosenPreset ?? entrancePresets[0]

  function handleKeyDown(keyEvent: KeyDownEvent) {
    const nextPreset = pickNextPreset(
      presetReachedByTab,
      keyEvent.nativeEvent.key,
    )

    if (nextPreset == null) {
      return
    }

    keyEvent.preventDefault()
    tiles.current.get(nextPreset)?.focus()
    onPress(nextPreset)
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="radiogroup"
      style={looks.tiles}
      onKeyDown={handleKeyDown}
    >
      {entrancePresets.map(function showTile(preset) {
        function rememberTile(tile: ViewInstance | null) {
          if (tile != null) {
            tiles.current.set(preset, tile)
          }
        }

        return (
          <EntranceTile
            key={preset}
            isChosen={preset == chosenPreset}
            isReachedByTab={preset == presetReachedByTab}
            preset={preset}
            ref={rememberTile}
            size={size}
            onPress={onPress}
          />
        )
      })}
    </View>
  )
}

function EntranceTile({
  preset,
  size,
  isChosen,
  isReachedByTab,
  onPress,
  ref,
}: EntranceTileProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const [isHovered, setIsHovered] = useState(false)

  const color = pickInk(design, isChosen || isHovered)

  function handlePress() {
    onPress(preset)
  }

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  return (
    <Pressable
      accessibilityLabel={preset}
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      aria-checked={isChosen}
      ref={ref}
      style={[
        looks.tile,
        size == 'lg' && looks.largeTile,
        isChosen && looks.chosenTile,
      ]}
      tabIndex={pickTabIndex(isReachedByTab)}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={handlePress}
    >
      <EntranceSign color={color} preset={preset} size={SIGN_SIZES[size]} />
      <Text
        style={[
          looks.name,
          size == 'lg' && looks.largeName,
          isChosen && looks.chosenName,
          { color },
        ]}
      >
        {preset}
      </Text>
    </Pressable>
  )
}

const SIGN_SIZES = { sm: 22, lg: 26 }

export function pickNextPreset(preset: EntrancePreset, key: string) {
  const place = entrancePresets.indexOf(preset)

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return entrancePresets[place + 1] ?? entrancePresets[0]

    case 'ArrowLeft':
    case 'ArrowUp':
      return entrancePresets.at(place - 1)

    default:
      return undefined
  }
}

function pickInk(design: Design, isClear: boolean) {
  if (isClear) {
    return design.foreground
  }

  return design.mutedForeground
}

// The arrow keys walk between the tiles, so Tab stops at only one of them.
function pickTabIndex(isReachedByTab: boolean) {
  if (isReachedByTab) {
    return 0
  }

  return -1
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // The ground shows through the gaps as hairlines.
    tiles: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: 12,
      borderCurve: 'continuous',
      backgroundColor: docsColors.hairline,
    },
    tile: {
      flexBasis: '24%',
      flexGrow: 1,
      alignItems: 'center',
      gap: 5,
      paddingTop: 9,
      paddingBottom: 7,
      outlineOffset: -2,
      backgroundColor: design.background,
    },
    largeTile: {
      gap: 8,
      paddingTop: 16,
      paddingBottom: 13,
    },
    chosenTile: {
      backgroundColor: docsColors.stage,
    },
    // Small enough for slide-start to fit a quarter of the narrowest panel.
    name: {
      fontSize: 10,
      letterSpacing: -0.2,
    },
    largeName: {
      fontSize: 12,
    },
    chosenName: {
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
