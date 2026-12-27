import { type Corners, theme } from 'base-native/theme'
import type { ThemeMode } from 'base-native/theme-toggle'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'
import { docsColors } from '@/docs/docs-colors'
import { storeThemeMode } from '@/docs/theme-document'
import { usePageTheme } from '@/docs/use-page-theme'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

import { narrowWindow } from './window-widths'

interface ThemeChoices {
  brand: string
  corners: Corners
}

interface ThemeBarProps {
  choices: ThemeChoices
  onChoicesChange: (choices: ThemeChoices) => void
}

interface ChoiceProps {
  label: string
  isChosen: boolean
  onChoose: () => void
}

const brands = [
  { name: 'Ink', color: '#111113' },
  { name: 'Cobalt', color: '#2b50e2' },
  { name: 'Fern', color: '#1c7a4d' },
  { name: 'Clay', color: '#c2410c' },
  { name: 'Violet', color: '#6a45e0' },
]

const cornerChoices: { corners: Corners; label: string }[] = [
  { corners: 'square', label: copy.squareCorners },
  { corners: 'soft', label: copy.softCorners },
  { corners: 'round', label: copy.roundCorners },
]

const modeChoices: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: copy.light },
  { mode: 'dark', label: copy.dark },
]

export const firstThemeChoices: ThemeChoices = {
  brand: '#2b50e2',
  corners: 'soft',
}

export function ThemeBar({ choices, onChoicesChange }: ThemeBarProps) {
  const pageTheme = usePageTheme()

  return (
    <WindowBox
      accessibilityLabel={copy.themeBar}
      id="front-theme-bar"
      role="group"
      style={looks.bar}
      windowLooks={barLooks}
    >
      <View style={[looks.choices, looks.brands]}>
        {brands.map(function showBrand(brand) {
          return (
            <BrandChoice
              key={brand.name}
              color={brand.color}
              isChosen={brand.color == choices.brand}
              label={brand.name}
              onChoose={function chooseBrand() {
                onChoicesChange({ ...choices, brand: brand.color })
              }}
            />
          )
        })}
      </View>

      <View style={looks.choices}>
        {cornerChoices.map(function showCorners({ corners, label }) {
          const isChosen = corners == choices.corners

          return (
            <Choice
              key={corners}
              isChosen={isChosen}
              label={label}
              onChoose={function chooseCorners() {
                onChoicesChange({ ...choices, corners })
              }}
            >
              <View
                style={[
                  looks.corner,
                  cornerLooks[corners],
                  isChosen && looks.chosenCorner,
                ]}
              />
            </Choice>
          )
        })}
      </View>

      <WindowBox
        id="front-theme-modes"
        style={looks.choices}
        windowLooks={modeLooks}
      >
        {modeChoices.map(function showMode({ mode, label }) {
          const isChosen = mode == pageTheme

          return (
            <Choice
              key={mode}
              isChosen={isChosen}
              label={label}
              onChoose={function chooseMode() {
                storeThemeMode(mode)
              }}
            >
              <Text style={[looks.mode, isChosen && looks.chosenMode]}>
                {label}
              </Text>
            </Choice>
          )
        })}
      </WindowBox>
    </WindowBox>
  )
}

function BrandChoice({
  label,
  isChosen,
  onChoose,
  color,
}: ChoiceProps & { color: string }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={looks.pressArea}
      onPress={onChoose}
    >
      <View style={[looks.brand, isChosen && { borderColor: color }]}>
        <View style={[looks.brandDot, { backgroundColor: color }]} />
      </View>
    </Pressable>
  )
}

function Choice({
  label,
  isChosen,
  onChoose,
  children,
}: ChoiceProps & { children: ReactNode }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={looks.pressArea}
      onPress={onChoose}
    >
      <View style={[looks.choice, isChosen && looks.chosen]}>{children}</View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  bar: {
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    marginTop: -90,
    marginBottom: 34,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.floatShadow,
  },
  choices: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  brands: {
    height: 30,
    paddingStart: 2,
    paddingEnd: 8,
    borderEndWidth: 1,
    borderEndColor: docsColors.hairline,
  },
  // All ten choices must fit beside each other on a small phone, so only the
  // height is what a finger likes.
  pressArea: {
    height: 44,
    justifyContent: 'center',
  },
  brand: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.transparent,
    borderRadius: 15,
  },
  brandDot: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: docsColors.dotRim,
    borderRadius: 10,
  },
  choice: {
    minWidth: 32,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  chosen: {
    backgroundColor: docsColors.fill,
  },
  corner: {
    width: 14,
    height: 14,
    borderTopWidth: 2,
    borderStartWidth: 2,
    borderColor: theme.mutedForeground,
  },
  chosenCorner: {
    borderColor: theme.foreground,
  },
  mode: {
    color: theme.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  chosenMode: {
    color: theme.foreground,
  },
})

const barLooks: WindowLook[] = [
  { below: narrowWindow, look: { gap: 2, paddingInline: 5, paddingBlock: 0 } },
]

// The smallest phones have no room. There the button at the top does the same.
const modeLooks: WindowLook[] = [{ below: 388, look: { display: 'none' } }]

const cornerLooks = {
  square: { borderTopStartRadius: 0 },
  soft: { borderTopStartRadius: 5 },
  round: { borderTopStartRadius: 12 },
}
