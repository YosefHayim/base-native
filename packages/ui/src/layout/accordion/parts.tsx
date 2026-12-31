// How an accordion works. How it looks is in accordion.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'

type AccordionSelection = 'single' | 'multiple'

interface AccordionSharedProps {
  children: ReactNode
  disabled?: boolean
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface AccordionSingleProps extends AccordionSharedProps {
  collapsible?: boolean
  defaultValue?: string
  onValueChange?: (selected: string) => void
  type: 'single'
  value?: string
}

interface AccordionMultipleProps extends AccordionSharedProps {
  defaultValue?: string[]
  onValueChange?: (selected: string[]) => void
  type: 'multiple'
  value?: string[]
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps

export interface AccordionItemProps {
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  value: string
}

export interface AccordionTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface AccordionContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

type AccordionBoxProps = AccordionProps & {
  boxStyle: StyleProp<ViewStyle>
}

interface AccordionButtonProps extends AccordionTriggerProps {
  buttonStyle: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

interface AccordionTurnProps {
  children: ReactNode
}

interface AccordionPanelProps extends AccordionContentProps {
  panelStyle: StyleProp<ViewStyle>
  closedStyle: StyleProp<ViewStyle>
  textStyle: StyleProp<TextStyle>
}

interface AccordionOpen {
  applyOpenKeys: (nextOpenKeys: readonly string[]) => void
  isAccordionDisabled: boolean
  isCollapsible: boolean
  openKeys: readonly string[]
  type: AccordionSelection
}

interface AccordionSection {
  isSectionDisabled: boolean
  sectionKey: string
}

const CHEVRON_TURN_MILLISECONDS = 200

const SharedAccordionOpen = createContext<AccordionOpen | null>(null)
const SharedAccordionSection = createContext<AccordionSection | null>(null)

export function AccordionBox(accordionProps: AccordionBoxProps) {
  function readStartingKeys() {
    return readInitialOpenKeys(accordionProps)
  }

  const passedKeys = readPassedOpenKeys(accordionProps)
  const [openKeys, setOpenKeys] = useOwnValue(passedKeys, readStartingKeys)

  function applyOpenKeys(nextOpenKeys: readonly string[]) {
    setOpenKeys(nextOpenKeys)
    publishOpenKeys(accordionProps, nextOpenKeys)
  }

  const accordionOpen: AccordionOpen = {
    applyOpenKeys,
    isAccordionDisabled: accordionProps.disabled == true,
    isCollapsible: readIsCollapsible(accordionProps),
    openKeys,
    type: accordionProps.type,
  }

  return (
    <SharedAccordionOpen value={accordionOpen}>
      <Entrance
        preset={accordionProps.entrance}
        style={accordionProps.boxStyle}
      >
        <View style={accordionProps.style}>{accordionProps.children}</View>
      </Entrance>
    </SharedAccordionOpen>
  )
}

export function AccordionSectionBox({
  children,
  disabled = false,
  style,
  value: sectionKey,
}: AccordionItemProps) {
  const section: AccordionSection = {
    isSectionDisabled: disabled,
    sectionKey,
  }

  return (
    <SharedAccordionSection value={section}>
      <View style={style}>{children}</View>
    </SharedAccordionSection>
  )
}

export function AccordionButton({
  children,
  style,
  buttonStyle,
  blockedStyle,
  pressedStyle,
}: AccordionButtonProps) {
  const accordionOpen = useAccordionOpen()
  const section = useAccordionSection()
  const isOpen = accordionOpen.openKeys.includes(section.sectionKey)
  const isBlocked =
    accordionOpen.isAccordionDisabled || section.isSectionDisabled

  function handleTriggerPress() {
    if (isBlocked) {
      return
    }

    const nextOpenKeys = pickNextAccordionValue(
      accordionOpen.openKeys,
      section.sectionKey,
      accordionOpen.type,
      accordionOpen.isCollapsible,
    )

    accordionOpen.applyOpenKeys(nextOpenKeys)
  }

  const restingLook = [buttonStyle, isBlocked && blockedStyle, style]

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [restingLook, pressedStyle]
    }

    return restingLook
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isBlocked}
      aria-expanded={isOpen}
      disabled={isBlocked}
      style={pickPressedLook}
      onPress={handleTriggerPress}
    >
      {children}
    </Pressable>
  )
}

// Turns what it holds a quarter of the way round while its section is open.
export function AccordionTurn({ children }: AccordionTurnProps) {
  const accordionOpen = useAccordionOpen()
  const section = useAccordionSection()
  const isOpen = accordionOpen.openKeys.includes(section.sectionKey)
  const timeScale = useTimeScale()
  const turn = useAnimatedValue(pickChevronTurn(isOpen))

  useEffect(
    function turnChevron() {
      const nextTurn = pickChevronTurn(isOpen)

      const spin = Animated.timing(turn, {
        toValue: nextTurn,
        duration: CHEVRON_TURN_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      spin.start()
    },
    [isOpen, turn, timeScale],
  )

  const spinStyle = {
    transform: [
      {
        rotate: turn.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '90deg'],
        }),
      },
    ],
  }

  return <Animated.View style={spinStyle}>{children}</Animated.View>
}

// Fades in and out. Words on their own get the text look.
export function AccordionPanel({
  children,
  style,
  panelStyle,
  closedStyle,
  textStyle,
}: AccordionPanelProps) {
  const accordionOpen = useAccordionOpen()
  const section = useAccordionSection()
  const isOpen = accordionOpen.openKeys.includes(section.sectionKey)
  const fadeScale = useFadeScale()
  const opacity = useAnimatedValue(Number(isOpen))
  const [isCollapsed, setIsCollapsed] = useState(function readCollapsed() {
    return isOpen == false
  })

  useEffect(
    function fadePanel() {
      if (isOpen) {
        const opening = Animated.timing(opacity, {
          toValue: 1,
          duration: CHEVRON_TURN_MILLISECONDS * fadeScale,
          useNativeDriver: canUseNativeDriver(),
        })

        opening.start(function markExpanded(done) {
          if (done.finished) {
            setIsCollapsed(false)
          }
        })

        return
      }

      const closing = Animated.timing(opacity, {
        toValue: 0,
        duration: CHEVRON_TURN_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      closing.start(function hidePanel(done) {
        if (done.finished) {
          setIsCollapsed(true)
        }
      })
    },
    [fadeScale, isOpen, opacity],
  )

  // A closing panel stays in sight until it has faded away.
  const isHidden = isOpen == false && isCollapsed
  let chrome = panelStyle

  if (isHidden) {
    chrome = closedStyle
  }

  let panelBody = children

  if (typeof children == 'string') {
    panelBody = <Text style={textStyle}>{children}</Text>
  }

  return (
    <Animated.View style={[chrome, style, { opacity }]}>
      {panelBody}
    </Animated.View>
  )
}

export function pickChevronTurn(isOpen: boolean): number {
  if (isOpen) {
    return 1
  }

  return 0
}

export function pickNextAccordionValue(
  current: readonly string[],
  itemValue: string,
  type: AccordionSelection,
  collapsible: boolean,
): readonly string[] {
  // Multiple ignores collapsible, so this returns before that flag is read.
  if (type == 'multiple') {
    return pickNextMultipleOpenKeys(current, itemValue)
  }

  return pickNextSingleOpenKey(current, itemValue, collapsible)
}

function pickNextSingleOpenKey(
  current: readonly string[],
  itemValue: string,
  collapsible: boolean,
): readonly string[] {
  if (collapsible == false) {
    return [itemValue]
  }

  const isAlreadyOpen = current.includes(itemValue)

  if (isAlreadyOpen) {
    return []
  }

  return [itemValue]
}

function pickNextMultipleOpenKeys(
  current: readonly string[],
  itemValue: string,
): readonly string[] {
  function keepOtherOpenKey(openKey: string) {
    return openKey != itemValue
  }

  const isAlreadyOpen = current.includes(itemValue)

  if (isAlreadyOpen) {
    return current.filter(keepOtherOpenKey)
  }

  return [...current, itemValue]
}

function readInitialSingleKeys(
  defaultValue: string | undefined,
): readonly string[] {
  if (defaultValue == null) {
    return []
  }

  return [defaultValue]
}

function readInitialMultipleKeys(
  defaultValue: readonly string[] | undefined,
): readonly string[] {
  if (defaultValue == null) {
    return []
  }

  return [...defaultValue]
}

function readInitialOpenKeys(
  accordionProps: AccordionProps,
): readonly string[] {
  switch (accordionProps.type) {
    case 'single':
      return readInitialSingleKeys(accordionProps.defaultValue)

    case 'multiple':
      return readInitialMultipleKeys(accordionProps.defaultValue)
  }
}

function readPassedOpenKeys(
  accordionProps: AccordionProps,
): readonly string[] | undefined {
  if (accordionProps.value == null) {
    return undefined
  }

  switch (accordionProps.type) {
    case 'single':
      return [accordionProps.value]

    case 'multiple':
      return accordionProps.value
  }
}

function readIsCollapsible(accordionProps: AccordionProps): boolean {
  switch (accordionProps.type) {
    case 'multiple':
      return false

    case 'single':
      return accordionProps.collapsible ?? false
  }
}

function publishSingleKey(
  onValueChange: ((selected: string) => void) | undefined,
  nextOpenKeys: readonly string[],
) {
  if (onValueChange == null) {
    return
  }

  // Radix reports a closed single accordion as an empty string.
  const selectedKey = nextOpenKeys[0] ?? ''

  onValueChange(selectedKey)
}

function publishMultipleKeys(
  onValueChange: ((selected: string[]) => void) | undefined,
  nextOpenKeys: readonly string[],
) {
  if (onValueChange == null) {
    return
  }

  const selectedKeys = [...nextOpenKeys]

  onValueChange(selectedKeys)
}

function publishOpenKeys(
  accordionProps: AccordionProps,
  nextOpenKeys: readonly string[],
): void {
  switch (accordionProps.type) {
    case 'single':
      publishSingleKey(accordionProps.onValueChange, nextOpenKeys)
      return

    case 'multiple':
      publishMultipleKeys(accordionProps.onValueChange, nextOpenKeys)
      return
  }
}

function useAccordionOpen(): AccordionOpen {
  const accordionOpen = useContext(SharedAccordionOpen)

  if (accordionOpen == null) {
    throw new Error('Accordion parts need to sit inside Accordion')
  }

  return accordionOpen
}

function useAccordionSection(): AccordionSection {
  const section = useContext(SharedAccordionSection)

  if (section == null) {
    throw new Error('Accordion parts need to sit inside AccordionItem')
  }

  return section
}
