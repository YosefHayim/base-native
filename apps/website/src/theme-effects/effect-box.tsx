import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { useThemeSpread } from 'touchmade/use-theme-spread'

import copy from '@/components/theme/theme-toggle/words.json'
import { writeClipboardSample } from '@/docs/component-page/copy-code-button'
import { docsColors } from '@/docs/theme/docs-colors'
import { storeThemeMode } from '@/docs/theme/theme-document'
import { usePageTheme } from '@/docs/theme/use-page-theme'

import { EffectPicture, type EffectPictureProps } from './effect-picture'
import {
  READING_SCREEN,
  SCREEN_PADDING,
  TOGGLE_SIDE,
} from './reading-screen-size'
import { ScenePicture } from './scene-picture'
import type { PlayableScene } from './use-all-scenes'

const TOGGLE_MIDDLE = SCREEN_PADDING + TOGGLE_SIDE / 2

interface EffectNameProps {
  name: string
}

interface SceneBoxProps {
  name: string
  // Missing until the scenes are loaded. The box has its size and name already.
  scene: PlayableScene | undefined
  startTime: number
}

// The scene plays over the whole page, out of the button on the small screen.
export function SceneBox({ name, scene, startTime }: SceneBoxProps) {
  const { buttonRef, changeTheme, layer } = useThemeSpread({
    colorMode: usePageTheme(),
    onColorModeChange: storeThemeMode,
    spread: scene,
  })

  return (
    <View style={styles.box}>
      <Pressable
        accessibilityLabel={`${copy.showcaseWay} ${name}`}
        accessibilityRole="button"
        style={styles.picture}
        onPress={changeTheme}
      >
        {scene != null && <ScenePicture scene={scene} startTime={startTime} />}
        <View ref={buttonRef} style={styles.buttonOfScene} />
      </Pressable>

      <EffectName name={name} />

      {layer}
    </View>
  )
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
    <View style={styles.box}>
      <Pressable
        accessibilityLabel={`${copy.showcaseWay} ${spread}`}
        accessibilityRole="button"
        ref={buttonRef}
        style={[styles.picture, isHovered && styles.hoveredPicture]}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPress={changeTheme}
      >
        <EffectPicture spread={spread} startTime={startTime} />
      </Pressable>

      <EffectName name={spread} />

      {layer}
    </View>
  )
}

function EffectName({ name }: EffectNameProps) {
  const [isCopied, setIsCopied] = useState(false)

  async function copyName() {
    const didCopy = await writeClipboardSample(name)

    setIsCopied(didCopy)
  }

  function forgetCopy() {
    setIsCopied(false)
  }

  return (
    <Pressable
      accessibilityLabel={writeCopyLabel(name, isCopied)}
      accessibilityRole="button"
      style={styles.name}
      onBlur={forgetCopy}
      onHoverOut={forgetCopy}
      onPress={copyName}
    >
      <Text numberOfLines={1} style={styles.nameWords}>
        {name}
      </Text>
      {isCopied && <Icon name="check" width={14} />}
      {isCopied == false && (
        <Icon color="mutedForeground" name="copy" width={14} />
      )}
    </Pressable>
  )
}

function writeCopyLabel(name: string, isCopied: boolean) {
  if (isCopied) {
    return `${copy.showcaseCopied} ${name}`
  }

  return `${copy.showcaseCopy} ${name}`
}

const styles = StyleSheet.create({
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
  // Where the reading screen has its toggle.
  buttonOfScene: {
    position: 'absolute',
    top: `${(TOGGLE_MIDDLE / READING_SCREEN.height) * 100}%`,
    insetInlineEnd: `${(TOGGLE_MIDDLE / READING_SCREEN.width) * 100}%`,
    width: 0,
    height: 0,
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
