import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { type Corners, design } from 'touchmade/design'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { TravellingMarkRoom, useMarkStop } from 'touchmade/travelling-mark'

import copy from '@/copy/home.json'
import { docsColors } from '@/docs/docs-colors'
import { storeThemeMode } from '@/docs/theme-document'
import { usePageTheme } from '@/docs/use-page-theme'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

export interface DesignChoices {
  brand: string
  corners: Corners
}

interface DesignBarProps {
  choices: DesignChoices
  onChoicesChange: (choices: DesignChoices) => void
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

export const firstDesignChoices: DesignChoices = {
  brand: '#2b50e2',
  corners: 'soft',
}

export function DesignBar({ choices, onChoicesChange }: DesignBarProps) {
  const pageTheme = usePageTheme()

  return (
    <WindowBox
      accessibilityLabel={copy.designBar}
      id="front-design-bar"
      role="group"
      style={looks.bar}
      windowLooks={barLooks}
    >
      <WindowBox
        id="front-design-brands"
        style={[looks.choices, looks.brands]}
        windowLooks={brandLooks}
      >
        <TravellingMarkRoom
          markStyle={[looks.ring, { borderColor: choices.brand }]}
          radius={RING_SIDE / 2}
          style={looks.choices}
        >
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
        </TravellingMarkRoom>
      </WindowBox>

      <TravellingMarkRoom
        markStyle={looks.chosen}
        radius={CHOICE_RADIUS}
        style={looks.choices}
      >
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
      </TravellingMarkRoom>

      <TravellingMarkRoom
        markStyle={looks.chosen}
        radius={CHOICE_RADIUS}
        style={looks.choices}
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
      </TravellingMarkRoom>
    </WindowBox>
  )
}

function BrandChoice({
  label,
  isChosen,
  onChoose,
  color,
}: ChoiceProps & { color: string }) {
  const { stopRef, hasOwnMark } = useMarkStop(isChosen)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={looks.pressArea}
      onPress={onChoose}
    >
      <View
        ref={stopRef}
        style={[looks.ring, looks.brand, hasOwnMark && { borderColor: color }]}
      >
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
  const { stopRef, hasOwnMark } = useMarkStop(isChosen)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={looks.pressArea}
      onPress={onChoose}
    >
      <View ref={stopRef} style={[looks.choice, hasOwnMark && looks.chosen]}>
        {children}
      </View>
    </Pressable>
  )
}

const RING_SIDE = 30
const CHOICE_RADIUS = 10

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
  },
  brands: {
    height: 30,
    paddingStart: 2,
    paddingEnd: 8,
    borderEndWidth: 1,
    borderEndColor: docsColors.hairline,
  },
  pressArea: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    borderWidth: 2,
    borderColor: design.transparent,
    borderRadius: RING_SIDE / 2,
  },
  brand: {
    width: RING_SIDE,
    height: RING_SIDE,
    alignItems: 'center',
    justifyContent: 'center',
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
    borderRadius: CHOICE_RADIUS,
  },
  chosen: {
    backgroundColor: docsColors.fill,
  },
  corner: {
    width: 14,
    height: 14,
    borderTopWidth: 2,
    borderStartWidth: 2,
    borderColor: design.mutedForeground,
  },
  chosenCorner: {
    borderColor: design.foreground,
  },
  mode: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  chosenMode: {
    color: design.foreground,
  },
})

// Side by side the choices are 500 wide. A phone gets the colors in one row and
// the rest in a second one, so each stays wide enough for a finger.
const twoRowsWindow = 540

const barLooks: WindowLook[] = [
  {
    below: twoRowsWindow,
    look: {
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: 2,
      rowGap: 0,
      maxWidth: 264,
    },
  },
]

const brandLooks: WindowLook[] = [
  {
    below: twoRowsWindow,
    look: { borderColor: design.transparent, paddingInline: 0, height: 44 },
  },
]

const cornerLooks = {
  square: { borderTopStartRadius: 0 },
  soft: { borderTopStartRadius: 5 },
  round: { borderTopStartRadius: 12 },
}
