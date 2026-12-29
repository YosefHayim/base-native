import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { ChevronRightMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  const [turn] = useState(function createTurn() {
    return createChevronTurn(isOpen)
  })

  useEffect(
    function turnChevron() {
      const nextTurn = pickChevronTurn(isOpen)
      const isNativeDriver = canUseNativeDriver()

      const spin = Animated.timing(turn, {
        toValue: nextTurn,
        duration: CHEVRON_TURN_MILLISECONDS * timeScale,
        useNativeDriver: isNativeDriver,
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
      <ChevronRightMark color={design.mutedForeground} />
    </Animated.View>
  )
}

export function Accordion(accordionProps: AccordionProps) {
  const looks = useLooks(describeLooks)

  function createStoredKeys() {
    return readInitialOpenKeys(accordionProps)
  }

  const [storedKeys, setStoredKeys] = useState(createStoredKeys)
  const isAccordionDisabled = accordionProps.disabled == true
  const isCollapsible = readIsCollapsible(accordionProps)
  const openKeys = readCurrentOpenKeys(accordionProps, storedKeys)

  function applyOpenKeys(nextOpenKeys: readonly string[]) {
    const isUncontrolled = accordionProps.value == null

    if (isUncontrolled) {
      setStoredKeys(nextOpenKeys)
    }

    publishOpenKeys(accordionProps, nextOpenKeys)
  }

  const accordionOpen: AccordionOpen = {
    applyOpenKeys,
    isAccordionDisabled,
    isCollapsible,
    openKeys,
    type: accordionProps.type,
  }

  const entrance = accordionProps.entrance

  return (
    <sharedAccordionOpen.Provider value={accordionOpen}>
      <Entrance preset={entrance} style={looks.root}>
        <View style={accordionProps.style}>{accordionProps.children}</View>
      </Entrance>
    </sharedAccordionOpen.Provider>
  )
}

export function AccordionItem({
  children,
  disabled = false,
  style,
  value: sectionKey,
}: AccordionItemProps) {
  const looks = useLooks(describeLooks)
  const section: AccordionSection = {
    isSectionDisabled: disabled,
    sectionKey,
  }

  return (
    <sharedAccordionSection.Provider value={section}>
      <View style={[looks.section, style]}>{children}</View>
    </sharedAccordionSection.Provider>
  )
}

export function AccordionTrigger({ children, style }: AccordionTriggerProps) {
  const looks = useLooks(describeLooks)
  const accordionOpen = useAccordionOpen()
  const section = useAccordionSection()
  const isOpen = accordionOpen.openKeys.includes(section.sectionKey)
  const isBlocked = isTriggerBlocked(
    accordionOpen.isAccordionDisabled,
    section.isSectionDisabled,
  )

  function handleTriggerPress() {
    const isPressBlocked = isBlocked

    if (isPressBlocked) {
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

  const restingLook = pickTriggerLook(isBlocked, style, looks)

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [restingLook, looks.pressed]
    }

    return restingLook
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isBlocked, expanded: isOpen }}
      aria-expanded={isOpen}
      disabled={isBlocked}
      style={pickPressedLook}
      onPress={handleTriggerPress}
    >
      <Text style={looks.triggerLabel}>{children}</Text>
      <AccordionChevron isOpen={isOpen} />
    </Pressable>
  )
}

function AccordionPanelBody({ children }: AccordionContentProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.panelText}>{children}</Text>
  }

  return children
}

export function AccordionContent({ children, style }: AccordionContentProps) {
  const looks = useLooks(describeLooks)
  const accordionOpen = useAccordionOpen()
  const section = useAccordionSection()
  const isOpen = accordionOpen.openKeys.includes(section.sectionKey)
  const fadeScale = useFadeScale()
  const [opacity] = useState(function createOpacity() {
    return createPanelOpacity(isOpen)
  })
  const [isCollapsed, setIsCollapsed] = useState(function readCollapsed() {
    const isClosed = isOpen == false

    return isClosed
  })

  useEffect(
    function fadePanel() {
      const isOpening = isOpen

      if (isOpening) {
        const isNativeDriver = canUseNativeDriver()

        const opening = Animated.timing(opacity, {
          toValue: 1,
          duration: CHEVRON_TURN_MILLISECONDS * fadeScale,
          useNativeDriver: isNativeDriver,
        })

        opening.start(function markExpanded(done) {
          const didFinish = done.finished

          if (didFinish) {
            setIsCollapsed(false)
          }
        })

        return
      }

      const isNativeDriver = canUseNativeDriver()

      const closing = Animated.timing(opacity, {
        toValue: 0,
        duration: CHEVRON_TURN_MILLISECONDS * fadeScale,
        useNativeDriver: isNativeDriver,
      })

      closing.start(function hidePanel(done) {
        const didFinish = done.finished

        if (didFinish) {
          setIsCollapsed(true)
        }
      })
    },
    [fadeScale, isOpen, opacity],
  )

  const panelChrome = pickPanelChrome(isOpen, isCollapsed, looks)

  return (
    <Animated.View style={[panelChrome, style, { opacity }]}>
      <AccordionPanelBody>{children}</AccordionPanelBody>
    </Animated.View>
  )
}

const PRESSED_OPACITY = 0.6
const PANEL_LINE_HEIGHT = 21

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickNextSingleOpenKey(
  current: readonly string[],
  itemValue: string,
  collapsible: boolean,
): readonly string[] {
  const staysOpen = collapsible == false

  if (staysOpen) {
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
  const isOpened = isOpen

  if (isOpened) {
    return 1
  }

  return 0
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

function createChevronTurn(isOpen: boolean) {
  return new Animated.Value(pickChevronTurn(isOpen))
}

function createPanelOpacity(isOpen: boolean) {
  const isOpened = isOpen

  if (isOpened) {
    return new Animated.Value(1)
  }

  return new Animated.Value(0)
}

function pickPanelChrome(isOpen: boolean, isCollapsed: boolean, looks: Looks) {
  const isShown = isOpen

  if (isShown) {
    return looks.panel
  }

  const isStillClosing = isCollapsed == false

  if (isStillClosing) {
    return looks.panel
  }

  return looks.closed
}

export function pickNextAccordionValue(
  current: readonly string[],
  itemValue: string,
  type: AccordionSelection,
  collapsible: boolean,
): readonly string[] {
  const isMultiple = type == 'multiple'

  // Multiple ignores collapsible, so this returns before that flag is read.
  if (isMultiple) {
    return pickNextMultipleOpenKeys(current, itemValue)
  }

  return pickNextSingleOpenKey(current, itemValue, collapsible)
}

function readInitialSingleKeys(
  defaultValue: string | undefined,
): readonly string[] {
  const isMissingDefault = defaultValue == null

  if (isMissingDefault) {
    return []
  }

  return [defaultValue]
}

function readInitialMultipleKeys(
  defaultValue: readonly string[] | undefined,
): readonly string[] {
  const isMissingDefault = defaultValue == null

  if (isMissingDefault) {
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

function readControlledSingleKeys(
  selectedKey: string | undefined,
): readonly string[] | null {
  const isUncontrolled = selectedKey == null

  if (isUncontrolled) {
    return null
  }

  return [selectedKey]
}

function readControlledMultipleKeys(
  selectedKeys: readonly string[] | undefined,
): readonly string[] | null {
  const isUncontrolled = selectedKeys == null

  if (isUncontrolled) {
    return null
  }

  return selectedKeys
}

function pickShownOpenKeys(
  controlledKeys: readonly string[] | null,
  storedKeys: readonly string[],
): readonly string[] {
  const isUncontrolled = controlledKeys == null

  if (isUncontrolled) {
    return storedKeys
  }

  return controlledKeys
}

function readCurrentOpenKeys(
  accordionProps: AccordionProps,
  storedKeys: readonly string[],
): readonly string[] {
  switch (accordionProps.type) {
    case 'single': {
      const controlledKeys = readControlledSingleKeys(accordionProps.value)

      return pickShownOpenKeys(controlledKeys, storedKeys)
    }

    case 'multiple': {
      const controlledKeys = readControlledMultipleKeys(accordionProps.value)

      return pickShownOpenKeys(controlledKeys, storedKeys)
    }
  }
}

function readSingleCollapsible(collapsible: boolean | undefined): boolean {
  const isMissingCollapsible = collapsible == null

  if (isMissingCollapsible) {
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
  const isMissingChange = onValueChange == null

  if (isMissingChange) {
    return
  }

  const selectedKey = readSingleSelectedKey(nextOpenKeys)

  onValueChange(selectedKey)
}

function publishMultipleKeys(
  onValueChange: ((selected: string[]) => void) | undefined,
  nextOpenKeys: readonly string[],
) {
  const isMissingChange = onValueChange == null

  if (isMissingChange) {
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
  const accordionOpen = useContext(sharedAccordionOpen)

  const isAccordionMissing = accordionOpen == null

  if (isAccordionMissing) {
    throw new Error('Accordion parts need to sit inside Accordion')
  }

  return accordionOpen
}

function useAccordionSection(): AccordionSection {
  const section = useContext(sharedAccordionSection)

  const isSectionMissing = section == null

  if (isSectionMissing) {
    throw new Error('Accordion parts need to sit inside AccordionItem')
  }

  return section
}

function isTriggerBlocked(
  isAccordionDisabled: boolean,
  isSectionDisabled: boolean,
): boolean {
  const isAccordionBlocked = isAccordionDisabled

  if (isAccordionBlocked) {
    return true
  }

  return isSectionDisabled
}

function pickTriggerLook(
  isBlocked: boolean,
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const isPressBlocked = isBlocked

  if (isPressBlocked) {
    return [looks.trigger, looks.disabled, style]
  }

  return [looks.trigger, style]
}

const CHEVRON_TURN_MILLISECONDS = 200

const sharedAccordionOpen = createContext<AccordionOpen | null>(null)
const sharedAccordionSection = createContext<AccordionSection | null>(null)

prepareLooks(describeLooks)
