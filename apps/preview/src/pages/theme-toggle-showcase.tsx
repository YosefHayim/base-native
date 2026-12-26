import { theme } from 'base-native/theme'
import {
  THEME_SPREADS,
  type ThemeSpread,
  ThemeToggle,
} from 'base-native/theme-toggle'
import { useThemeSpread } from 'base-native/use-theme-spread'
import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import copy from '@/copy/theme-toggle.json'
import { docsColors } from '@/docs/docs-colors'
import { storeThemeMode } from '@/docs/theme-document'
import { ThemeSpreadSign } from '@/docs/theme-spread-sign'
import { usePageTheme } from '@/docs/use-page-theme'

const narrowestWindowSideBySide = 1000
const narrowestWindowWithFiveColumns = 560

interface ReadingScreenProps {
  spread: ThemeSpread
}

interface SpreadTileProps {
  spread: ThemeSpread
  isChosen: boolean
  onChoose: (spread: ThemeSpread) => void
}

export function ThemeToggleShowcase() {
  const [chosenSpread, setChosenSpread] = useState<ThemeSpread>('circle')
  const viewport = useWindowDimensions()
  const isStacked = viewport.width < narrowestWindowSideBySide

  return (
    <View style={[looks.board, isStacked && looks.stackedBoard]}>
      <View style={[looks.stage, isStacked && looks.stackedStage]}>
        <ReadingScreen spread={chosenSpread} />
      </View>

      <View
        accessibilityLabel={copy.showcaseGrid}
        role="group"
        style={looks.tiles}
      >
        {THEME_SPREADS.map(function showTile(spread) {
          return (
            <SpreadTile
              key={spread}
              isChosen={spread == chosenSpread}
              spread={spread}
              onChoose={setChosenSpread}
            />
          )
        })}
      </View>
    </View>
  )
}

function ReadingScreen({ spread }: ReadingScreenProps) {
  const pageTheme = usePageTheme()

  return (
    <View style={looks.screen}>
      <View style={looks.screenBar}>
        <Text style={looks.quietWords}>{copy.showcaseChapter}</Text>
        <ThemeToggle
          colorMode={pageTheme}
          label={copy.themeLabel}
          spread={spread}
          onColorModeChange={storeThemeMode}
        />
      </View>

      <View style={looks.story}>
        <Text style={looks.storyTitle}>{copy.showcaseTitle}</Text>
        {copy.showcaseLines.map(showParagraph)}
      </View>

      <View style={looks.reading}>
        <View style={looks.track}>
          <View style={looks.readPart} />
        </View>
        <View style={looks.screenBar}>
          <Text style={looks.quietWords}>{copy.showcasePage}</Text>
          <Text style={looks.quietWords}>{copy.showcaseLeft}</Text>
        </View>
      </View>
    </View>
  )
}

function showParagraph(paragraph: string) {
  return (
    <Text key={paragraph} style={looks.paragraph}>
      {paragraph}
    </Text>
  )
}

function SpreadTile({ spread, isChosen, onChoose }: SpreadTileProps) {
  const [isHovered, setIsHovered] = useState(false)
  const viewport = useWindowDimensions()
  const hasThreeColumns = viewport.width < narrowestWindowWithFiveColumns

  const { buttonRef, changeTheme, layer } = useThemeSpread({
    colorMode: usePageTheme(),
    onColorModeChange: storeThemeMode,
    spread,
  })

  function handlePress() {
    onChoose(spread)
    changeTheme()
  }

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  return (
    <>
      <Pressable
        accessibilityLabel={`${copy.showcaseWay} ${spread}`}
        accessibilityRole="button"
        aria-pressed={isChosen}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPress={handlePress}
        ref={buttonRef}
        style={[
          looks.tile,
          hasThreeColumns && looks.wideTile,
          isChosen && looks.chosenTile,
        ]}
      >
        <ThemeSpreadSign size={26} spread={spread} />
        <Text
          numberOfLines={1}
          style={[
            looks.tileName,
            (isChosen || isHovered) && looks.chosenTileName,
          ]}
        >
          {spread}
        </Text>
      </Pressable>

      {layer}
    </>
  )
}

const looks = StyleSheet.create({
  board: {
    width: '100%',
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
  },
  stackedBoard: {
    flexDirection: 'column',
  },
  stage: {
    width: 264,
    padding: 24,
  },
  stackedStage: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
  },
  screen: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 24,
  },
  screenBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quietWords: {
    color: theme.mutedForeground,
    fontSize: 12,
  },
  story: {
    gap: 14,
  },
  storyTitle: {
    color: theme.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  paragraph: {
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 25,
  },
  reading: {
    gap: 10,
  },
  track: {
    height: 3,
    borderRadius: 2,
    backgroundColor: theme.secondary,
  },
  readPart: {
    width: '25%',
    height: 3,
    borderRadius: 2,
    backgroundColor: theme.foreground,
  },
  tiles: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: -1,
    marginEnd: -1,
  },
  tile: {
    width: '20%',
    height: 86,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderTopWidth: 1,
    borderStartWidth: 1,
    borderColor: docsColors.hairline,
    marginTop: -1,
    marginBottom: 1,
  },
  wideTile: {
    width: '33.333%',
  },
  chosenTile: {
    backgroundColor: docsColors.stage,
  },
  tileName: {
    color: theme.mutedForeground,
    fontSize: 11.5,
  },
  chosenTileName: {
    color: theme.foreground,
  },
})
