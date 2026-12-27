import { design } from 'base-native/design'
import { Icon } from 'base-native/icon'
import type { ThemeSpread } from 'base-native/theme-toggle'
import { useThemeSpread } from 'base-native/use-theme-spread'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/theme-toggle.json'
import { writeClipboardSample } from '@/docs/copy-code-button'
import { docsColors } from '@/docs/docs-colors'
import { storeThemeMode } from '@/docs/theme-document'
import { usePageTheme } from '@/docs/use-page-theme'

import { EffectPicture, type EffectPictureProps } from './effect-picture'
import { READING_SCREEN } from './reading-screen-size'

interface EffectNameProps {
  spread: ThemeSpread
}

export function EffectBox({ spread, startTime }: EffectPictureProps) {
  const [isHovered, setIsHovered] = useState(false)

  const { buttonRef, changeTheme, layer } = useThemeSpread({
    colorMode: usePageTheme(),
    onColorModeChange: storeThemeMode,
    spread,
  })

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  return (
    <View style={looks.box}>
      <Pressable
        accessibilityLabel={`${copy.showcaseWay} ${spread}`}
        accessibilityRole="button"
        ref={buttonRef}
        style={[looks.picture, isHovered && looks.hoveredPicture]}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPress={changeTheme}
      >
        <EffectPicture spread={spread} startTime={startTime} />
      </Pressable>

      <EffectName spread={spread} />

      {layer}
    </View>
  )
}

function EffectName({ spread }: EffectNameProps) {
  const [isCopied, setIsCopied] = useState(false)

  async function copyName() {
    const didCopy = await writeClipboardSample(spread)

    setIsCopied(didCopy)
  }

  function forgetCopy() {
    setIsCopied(false)
  }

  return (
    <Pressable
      accessibilityLabel={writeCopyLabel(spread, isCopied)}
      accessibilityRole="button"
      style={looks.name}
      onBlur={forgetCopy}
      onHoverOut={forgetCopy}
      onPress={copyName}
    >
      <Text numberOfLines={1} style={looks.nameWords}>
        {spread}
      </Text>
      {isCopied && <Icon name="check" width={14} />}
      {isCopied == false && (
        <Icon color="mutedForeground" name="copy" width={14} />
      )}
    </Pressable>
  )
}

function writeCopyLabel(spread: ThemeSpread, isCopied: boolean) {
  if (isCopied) {
    return `${copy.showcaseCopied} ${spread}`
  }

  return `${copy.showcaseCopy} ${spread}`
}

const looks = StyleSheet.create({
  // For the phone app. In a browser the wall is a grid and gives the width.
  box: {
    flexGrow: 1,
    flexBasis: 140,
    minWidth: 0,
  },
  picture: {
    width: '100%',
    aspectRatio: READING_SCREEN.width / READING_SCREEN.height,
    overflow: 'hidden',
    borderRadius: 12,
    borderCurve: 'continuous',
    boxShadow: `0px 0px 0px 1px ${docsColors.hairline}`,
    backgroundColor: design.background,
  },
  hoveredPicture: {
    boxShadow: `0px 0px 0px 2px ${docsColors.accent}`,
  },
  name: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    paddingHorizontal: 2,
  },
  nameWords: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
  },
})
