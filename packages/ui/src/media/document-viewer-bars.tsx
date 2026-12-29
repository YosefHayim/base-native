import { type ReactNode, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text, TextInput } from '../design/text'
import { Announcement } from '../device/announcement'
import { Spinner } from '../feedback/spinner'
import { useFieldFocus } from '../hooks/use-field-focus'
import { Icon, type IconName } from '../icons/icon'
import { readTypedPage } from './document-viewer-rules'
import type { DocumentViewerLabels } from './document-viewer-words'

interface TitleBarProps {
  title: string
  description: string | undefined
  // The search, where the app can look for words.
  children: ReactNode
}

export function TitleBar({ title, description, children }: TitleBarProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.titleBar}>
      <View style={looks.titleWords}>
        <Text accessibilityRole="header" numberOfLines={1} style={looks.title}>
          {title}
        </Text>
        {description != null && (
          <Text numberOfLines={1} style={looks.description}>
            {description}
          </Text>
        )}
      </View>
      {children}
    </View>
  )
}

interface SearchRowProps {
  search: string
  onSearchChange: (search: string) => void
  hitNumber: number
  hitCount: number
  searching: boolean
  // A page that starts with a search must not pull the keyboard to it.
  wasPressedOpen: boolean
  onStep: (step: 1 | -1) => void
  onClose: () => void
  labels: DocumentViewerLabels
}

export function SearchRow({
  search,
  onSearchChange,
  hitNumber,
  hitCount,
  searching,
  wasPressedOpen,
  onStep,
  onClose,
  labels,
}: SearchRowProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const { isFocused, enterField, leaveField } = useFieldFocus()
  const hasHits = hitCount > 0
  let line = ''

  if (search.trim() != '' && searching == false) {
    line = labels.noHits
  }

  if (hasHits) {
    line = labels.formatHit(hitNumber, hitCount)
  }

  function goBack() {
    onStep(-1)
  }

  function goOn() {
    onStep(1)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, shiftKey } = event.nativeEvent

    if (key == 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }

    // Enter alone goes on, through the field itself.
    if (key == 'Enter' && shiftKey) {
      event.preventDefault()
      goBack()
    }
  }

  return (
    <View
      onKeyDownCapture={handleKeyDown}
      style={[looks.searchRow, isFocused && looks.searchRowInUse]}
    >
      <Announcement words={line} />

      <TextInput
        accessibilityLabel={labels.search}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={wasPressedOpen}
        onBlur={leaveField}
        onChangeText={onSearchChange}
        onFocus={enterField}
        onSubmitEditing={goOn}
        placeholder={labels.search}
        placeholderTextColor={design.mutedForeground}
        returnKeyType="search"
        style={looks.searchField}
        submitBehavior="submit"
        value={search}
      />

      {searching && (
        <Spinner entrance="none" label={labels.searching} size="sm" />
      )}
      {searching == false && <Text style={looks.hitLine}>{line}</Text>}

      <View style={looks.buttons}>
        <ViewerButton
          disabled={hasHits == false}
          icon="chevron-up"
          label={labels.previousHit}
          onPress={goBack}
        />
        <ViewerButton
          disabled={hasHits == false}
          icon="chevron-down"
          label={labels.nextHit}
          onPress={goOn}
        />
      </View>
    </View>
  )
}

interface FootBarProps {
  pageNumber: number
  pageCount: number
  onPageChange: (pageNumber: number) => void
  zoom: number
  canZoomIn: boolean
  canZoomOut: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onZoomBack: () => void
  hasSmallPages: boolean
  onSmallPagesChange: (hasSmallPages: boolean) => void
  // Without room for the size in numbers.
  isNarrow: boolean
  labels: DocumentViewerLabels
}

export function FootBar({
  pageNumber,
  pageCount,
  onPageChange,
  zoom,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onZoomBack,
  hasSmallPages,
  onSmallPagesChange,
  isNarrow,
  labels,
}: FootBarProps) {
  const looks = useLooks(describeLooks)
  let smallPagesLabel = labels.showPages

  if (hasSmallPages) {
    smallPagesLabel = labels.hidePages
  }

  function turnSmallPages() {
    onSmallPagesChange(hasSmallPages == false)
  }

  return (
    <View style={looks.footBar}>
      <ViewerButton
        icon="grid"
        isOn={hasSmallPages}
        label={smallPagesLabel}
        onPress={turnSmallPages}
      />

      <PageField
        labels={labels}
        onPageChange={onPageChange}
        pageCount={pageCount}
        pageNumber={pageNumber}
      />

      <View style={looks.space} />

      <View style={looks.buttons}>
        <ViewerButton
          disabled={canZoomOut == false}
          icon="minus"
          label={labels.zoomOut}
          onPress={onZoomOut}
        />
        {isNarrow == false && (
          <Pressable
            accessibilityLabel={`${labels.zoomBack}, ${Math.round(zoom * 100)}%`}
            accessibilityRole="button"
            onPress={onZoomBack}
            style={looks.zoomPress}
          >
            <Text style={looks.zoom}>{`${Math.round(zoom * 100)}%`}</Text>
          </Pressable>
        )}
        <ViewerButton
          disabled={canZoomIn == false}
          icon="plus"
          label={labels.zoomIn}
          onPress={onZoomIn}
        />
      </View>
    </View>
  )
}

interface PageFieldProps {
  pageNumber: number
  pageCount: number
  onPageChange: (pageNumber: number) => void
  labels: DocumentViewerLabels
}

// The number of the page is a field: type another one and go there.
function PageField({
  pageNumber,
  pageCount,
  onPageChange,
  labels,
}: PageFieldProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const [typedText, setTypedText] = useState<string | null>(null)

  // The field empties, so nobody deletes the old number first.
  function startTyping() {
    setTypedText('')
  }

  function stopTyping() {
    setTypedText(null)
  }

  function goToTypedPage() {
    const typedPage = readTypedPage(typedText ?? '', pageCount)

    if (typedPage != null) {
      onPageChange(typedPage)
    }
  }

  return (
    <View style={looks.pageField}>
      <View style={[looks.pagePlace, { width: readFieldWidth(pageCount) }]}>
        <View
          pointerEvents="none"
          style={[looks.pagePlate, typedText != null && looks.pagePlateFocused]}
        />
        <TextInput
          accessibilityLabel={labels.formatPage(pageNumber, pageCount)}
          inputMode="numeric"
          maxLength={5}
          onBlur={stopTyping}
          onChangeText={setTypedText}
          onFocus={startTyping}
          onSubmitEditing={goToTypedPage}
          placeholder={String(pageNumber)}
          placeholderTextColor={design.mutedForeground}
          returnKeyType="go"
          style={looks.pageNumber}
          submitBehavior="blurAndSubmit"
          value={typedText ?? String(pageNumber)}
        />
      </View>
      <Text style={looks.pageCount}>{`/ ${pageCount}`}</Text>
    </View>
  )
}

function readFieldWidth(pageCount: number) {
  return 24 + String(pageCount).length * 9
}

interface ViewerButtonProps {
  icon: IconName
  label: string
  isOn?: boolean
  disabled?: boolean
  onPress: () => void
}

export function ViewerButton({
  icon,
  label,
  isOn = false,
  disabled = false,
  onPress,
}: ViewerButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.button,
      isOn && looks.buttonOn,
      pressed && looks.buttonPressed,
      disabled && looks.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isOn, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.foreground} height={20} name={icon} width={20} />
    </Pressable>
  )
}

const TOUCH_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    titleBar: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingStart: 16,
      paddingEnd: 6,
    },
    titleWords: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    title: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 12.5,
    },
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingStart: 16,
      paddingEnd: 6,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    searchRowInUse: {
      borderTopColor: design.focusRing,
    },
    searchField: {
      flex: 1,
      minWidth: 0,
      height: 48,
      color: design.foreground,
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    hitLine: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    footBar: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 6,
      borderTopWidth: 1,
      borderTopColor: design.border,
      backgroundColor: design.background,
    },
    pageField: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingStart: 6,
    },
    // The field is as high as a finger, its plate is quieter.
    pagePlace: {
      height: TOUCH_SIDE,
      justifyContent: 'center',
    },
    pagePlate: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: TOUCH_SIDE - 12,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    pagePlateFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    pageNumber: {
      position: 'relative',
      width: '100%',
      height: TOUCH_SIDE,
      borderRadius: design.radiusMedium,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    pageCount: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
    },
    space: {
      flex: 1,
    },
    buttons: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    zoomPress: {
      minWidth: TOUCH_SIDE + 2,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    zoom: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    button: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    buttonOn: {
      backgroundColor: design.secondary,
    },
    buttonPressed: {
      opacity: 0.55,
    },
    disabled: {
      opacity: 0.35,
    },
  })

  return looks
}

prepareLooks(describeLooks)
