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
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type AccordionSelection = 'single' | 'multiple'

interface AccordionChevronProps {
  isOpen: boolean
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

type AccordionProps = AccordionSingleProps | AccordionMultipleProps

interface AccordionItemProps {
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  value: string
}

interface AccordionTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AccordionContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function AccordionChevron({ isOpen }: AccordionChevronProps) {
  const design = useDesign()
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

  return (
    <Animated.View style={spinStyle}>
      <ChevronRightIcon color={design.mutedForeground} width={16} />
    </Animated.View>
  )
}

export function Accordion(accordionProps: AccordionProps) {
  const styles = useStyles(createStyles)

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

  const entrance = accordionProps.entrance

  return (
    <SharedAccordionOpen value={accordionOpen}>
      <Entrance preset={entrance} style={styles.root}>
        <View style={accordionProps.style}>{accordionProps.children}</View>
      </Entrance>
    </SharedAccordionOpen>
  )
}

export function AccordionItem({
  children,
  disabled = false,
  style,
  value: sectionKey,
}: AccordionItemProps) {
  const styles = useStyles(createStyles)
  const section: AccordionSection = {
    isSectionDisabled: disabled,
    sectionKey,
  }

  return (
    <SharedAccordionSection value={section}>
      <View style={[styles.section, style]}>{children}</View>
    </SharedAccordionSection>
  )
}

export function AccordionTrigger({ children, style }: AccordionTriggerProps) {
  const styles = useStyles(createStyles)
  const accordionOpen = useAccordionOpen()
  const section = useAccordionSection()
  const isOpen = accordionOpen.openKeys.includes(section.sectionKey)
  const isBlocked = isTriggerBlocked(
    accordionOpen.isAccordionDisabled,
    section.isSectionDisabled,
  )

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

  const restingLook = pickTriggerLook(isBlocked, style, styles)

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [restingLook, styles.pressed]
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
      <Text style={styles.triggerLabel}>{children}</Text>
      <AccordionChevron isOpen={isOpen} />
    </Pressable>
  )
}

function AccordionPanelBody({ children }: AccordionContentProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.panelText}>{children}</Text>
  }

  return children
}

export function AccordionContent({ children, style }: AccordionContentProps) {
  const styles = useStyles(createStyles)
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

  const panelChrome = pickPanelChrome(isOpen, isCollapsed, styles)

  return (
    <Animated.View style={[panelChrome, style, { opacity }]}>
      <AccordionPanelBody>{children}</AccordionPanelBody>
    </Animated.View>
  )
}

const PRESSED_OPACITY = 0.6
const PANEL_LINE_HEIGHT = 21

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
    },
    section: {
      borderBottomColor: design.border,
      borderBottomWidth: 1,
    },
    trigger: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
      justifyContent: 'space-between',
      paddingVertical: design.buttonPaddingSmall,
      // The ring of the keys follows it.
      borderRadius: design.radiusMedium,
    },
    triggerLabel: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    panel: {
      paddingBottom: design.buttonPaddingSmall,
    },
    // With a height of 0 a keyboard and a screen reader still get into it.
    closed: {
      display: 'none',
    },
    // A View does not pass color down to its text.
    panelText: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: PANEL_LINE_HEIGHT,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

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

export function pickChevronTurn(isOpen: boolean): number {
  if (isOpen) {
    return 1
  }

  return 0
}

function pickPanelChrome(
  isOpen: boolean,
  isCollapsed: boolean,
  styles: Styles,
) {
  if (isOpen) {
    return styles.panel
  }

  const isStillClosing = isCollapsed == false

  if (isStillClosing) {
    return styles.panel
  }

  return styles.closed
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

function readSingleCollapsible(collapsible: boolean | undefined): boolean {
  if (collapsible == null) {
    return false
  }

  return collapsible
}

function readIsCollapsible(accordionProps: AccordionProps): boolean {
  switch (accordionProps.type) {
    case 'multiple':
      return false

    case 'single':
      return readSingleCollapsible(accordionProps.collapsible)
  }
}

function readSingleSelectedKey(nextOpenKeys: readonly string[]): string {
  const firstOpenKey = nextOpenKeys[0]

  // Radix reports a closed single accordion as an empty string.
  return firstOpenKey ?? ''
}

function publishSingleKey(
  onValueChange: ((selected: string) => void) | undefined,
  nextOpenKeys: readonly string[],
) {
  if (onValueChange == null) {
    return
  }

  const selectedKey = readSingleSelectedKey(nextOpenKeys)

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

function isTriggerBlocked(
  isAccordionDisabled: boolean,
  isSectionDisabled: boolean,
): boolean {
  if (isAccordionDisabled) {
    return true
  }

  return isSectionDisabled
}

function pickTriggerLook(
  isBlocked: boolean,
  style: StyleProp<ViewStyle> | undefined,
  styles: Styles,
) {
  if (isBlocked) {
    return [styles.trigger, styles.disabled, style]
  }

  return [styles.trigger, style]
}

const CHEVRON_TURN_MILLISECONDS = 200

const SharedAccordionOpen = createContext<AccordionOpen | null>(null)
const SharedAccordionSection = createContext<AccordionSection | null>(null)

prepareStyles(createStyles)
