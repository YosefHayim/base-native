import { type ReactNode, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import {
  type Design,
  drawFocusRing,
  TOUCH_SIDE,
} from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { Spinner } from '../../feedback/spinner/spinner'
import { useFieldFocus } from '../../hooks/use-field-focus'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { readTypedPage } from './rules'
import type { DocumentViewerWords } from './words'

interface TitleBarProps {
  title: string
  description: string | undefined
  // The search, where the app can look for words.
  children: ReactNode
}

export function TitleBar({ title, description, children }: TitleBarProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.titleBar}>
      <View style={styles.titleWords}>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        {description != null && (
          <Text numberOfLines={1} style={styles.description}>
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
  words: DocumentViewerWords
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
  words,
}: SearchRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { isFocused, enterField, leaveField } = useFieldFocus()
  const hasHits = hitCount > 0
  let line = ''

  if (search.trim() != '' && searching == false) {
    line = words.noHits
  }

  if (hasHits) {
    line = words.formatHit(hitNumber, hitCount)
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
      style={[styles.searchRow, isFocused && styles.searchRowInUse]}
    >
      <Announcement words={line} />

      <TextInput
        accessibilityLabel={words.search}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={wasPressedOpen}
        onBlur={leaveField}
        onChangeText={onSearchChange}
        onFocus={enterField}
        onSubmitEditing={goOn}
        placeholder={words.search}
        placeholderTextColor={design.mutedForeground}
        returnKeyType="search"
        style={styles.searchField}
        submitBehavior="submit"
        value={search}
      />

      {searching && (
        <Spinner entrance="none" label={words.searching} size="sm" />
      )}
      {searching == false && <Text style={styles.hitLine}>{line}</Text>}

      <View style={styles.buttons}>
        <ViewerButton
          disabled={hasHits == false}
          icon="chevron-up"
          label={words.previousHit}
          onPress={goBack}
        />
        <ViewerButton
          disabled={hasHits == false}
          icon="chevron-down"
          label={words.nextHit}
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
  words: DocumentViewerWords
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
  words,
}: FootBarProps) {
  const styles = useStyles(createStyles)
  let smallPagesLabel = words.showPages

  if (hasSmallPages) {
    smallPagesLabel = words.hidePages
  }

  function turnSmallPages() {
    onSmallPagesChange(hasSmallPages == false)
  }

  return (
    <View style={styles.footBar}>
      <ViewerButton
        icon="grid"
        isOn={hasSmallPages}
        label={smallPagesLabel}
        onPress={turnSmallPages}
      />

      <PageField
        words={words}
        onPageChange={onPageChange}
        pageCount={pageCount}
        pageNumber={pageNumber}
      />

      <View style={styles.space} />

      <View style={styles.buttons}>
        <ViewerButton
          disabled={canZoomOut == false}
          icon="minus"
          label={words.zoomOut}
          onPress={onZoomOut}
        />
        {isNarrow == false && (
          <Pressable
            accessibilityLabel={`${words.zoomBack}, ${Math.round(zoom * 100)}%`}
            accessibilityRole="button"
            onPress={onZoomBack}
            style={styles.zoomPress}
          >
            <Text style={styles.zoom}>{`${Math.round(zoom * 100)}%`}</Text>
          </Pressable>
        )}
        <ViewerButton
          disabled={canZoomIn == false}
          icon="plus"
          label={words.zoomIn}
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
  words: DocumentViewerWords
}

// The number of the page is a field: type another one and go there.
function PageField({
  pageNumber,
  pageCount,
  onPageChange,
  words,
}: PageFieldProps) {
  const styles = useStyles(createStyles)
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
    <View style={styles.pageField}>
      <View style={[styles.pagePlace, { width: readFieldWidth(pageCount) }]}>
        <View
          pointerEvents="none"
          style={[
            styles.pagePlate,
            typedText != null && styles.pagePlateFocused,
          ]}
        />
        <TextInput
          accessibilityLabel={words.formatPage(pageNumber, pageCount)}
          inputMode="numeric"
          maxLength={5}
          onBlur={stopTyping}
          onChangeText={setTypedText}
          onFocus={startTyping}
          onSubmitEditing={goToTypedPage}
          placeholder={String(pageNumber)}
          placeholderTextColor={design.mutedForeground}
          returnKeyType="go"
          style={styles.pageNumber}
          submitBehavior="blurAndSubmit"
          value={typedText ?? String(pageNumber)}
        />
      </View>
      <Text style={styles.pageCount}>{`/ ${pageCount}`}</Text>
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
  const styles = useStyles(createStyles)
  const design = useDesign()

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.button,
      isOn && styles.buttonOn,
      pressed && styles.buttonPressed,
      disabled && styles.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={isOn}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.foreground} height={20} name={icon} width={20} />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
