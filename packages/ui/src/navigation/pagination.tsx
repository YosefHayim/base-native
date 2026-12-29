// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt

import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { ChevronLeftMark, ChevronRightMark, EllipsisMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  TravellingMarkRoom,
  useMarkBarrier,
  useMarkStop,
} from '../motion/travelling-mark'

interface PaginationWords {
  previous: string
  next: string
  pagination: string
  goToPreviousPage: string
  goToNextPage: string
  morePages: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    pagination: PaginationWords
  }
}

const englishWords = {
  previous: 'Previous',
  next: 'Next',
  // Only heard, with a screen reader.
  pagination: 'pagination',
  goToPreviousPage: 'Go to previous page',
  goToNextPage: 'Go to next page',
  morePages: 'More pages',
}

type PaginationLinkSize = 'icon' | 'md'
type PaginationAlign = 'start' | 'center' | 'end'
type PaginationJustify = PaginationAlign | 'between'
type PageDirection = 'earlier' | 'later'

interface PaginationFaceProps {
  children: ReactNode
}

interface PaginationStepFaceProps {
  children: ReactNode
  fallback: string
}

interface PaginationControlProps {
  children: ReactNode
  onPress: (() => void) | undefined
  isSelected: boolean
  size: PaginationLinkSize
  style: StyleProp<ViewStyle> | undefined
  accessibilityLabel?: string
}

interface PaginationProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PaginationContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PaginationItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PaginationLinkProps {
  children?: ReactNode
  onPress?: (() => void) | undefined
  active?: boolean
  size?: PaginationLinkSize
  style?: StyleProp<ViewStyle>
}

interface PaginationEllipsisProps {
  style?: StyleProp<ViewStyle>
}

interface PaginationShellProps {
  children: ReactNode
  isFramed: boolean
  justify: PaginationJustify
  style?: StyleProp<ViewStyle>
}

interface PageLinksProps {
  currentLabel: string
  onPickPage?: ((pageLabel: string) => void) | undefined
  pageLabels: readonly string[]
  showsBreak: boolean
}

interface TrailingPageProps {
  currentLabel: string
  onPickPage?: ((pageLabel: string) => void) | undefined
  pageLabels: readonly string[]
  showsBreak: boolean
}

interface NumberedPageLinkProps {
  currentLabel: string
  onPickPage?: ((pageLabel: string) => void) | undefined
  pageLabel: string
}

interface BreakMarkProps {
  showsBreak: boolean
}

interface JoinedCellProps {
  isCurrent: boolean
  isLast: boolean
  isWide: boolean
  label: string
  onPress: () => void
}

interface PagePicking {
  currentLabel: string
  onPickPage: ((pageLabel: string) => void) | undefined
  pageLabels: readonly string[]
  // Three dots stand for the pages between the last two that are shown.
  hasHiddenPages: boolean
}

interface LeadingPages {
  currentLabel: string
  pageLabels: readonly string[]
  showsBreak: boolean
}

interface JoinedMarkProps {
  isLast: boolean
  isWide: boolean
}

interface PaginationDotPage {
  caption: string
  label: string
}

interface PaginationDotButtonProps {
  isCurrent: boolean
  onPickPage: (pageLabel: string) => void
  pageLabel: string
}

interface PaginationLineSegmentProps {
  isCurrent: boolean
  onPickPage: (pageLabel: string) => void
  pageLabel: string
}

interface PaginationNumberedProps {
  currentLabel: string
  framed: boolean
  nextLabel: string
  onPageChange: (pageLabel: string) => void
  pageLabels: readonly string[]
  previousLabel: string
  showBreak: boolean
  style?: StyleProp<ViewStyle>
}

interface PaginationMinimalProps {
  align: PaginationAlign
  caption: string
  framed: boolean
  nextLabel: string
  onNextPress?: () => void
  onPreviousPress?: () => void
  previousLabel: string
  style?: StyleProp<ViewStyle>
}

interface PaginationButtonGroupProps {
  align: PaginationAlign
  currentLabel: string
  nextLabel: string
  onPageChange?: (pageLabel: string) => void
  pageLabels: readonly string[]
  previousLabel: string
  style?: StyleProp<ViewStyle>
}

interface PaginationAdvancedProps {
  caption: string
  currentLabel: string
  centered: boolean
  nextLabel: string
  onPageChange?: (pageLabel: string) => void
  pageLabels: readonly string[]
  previousLabel: string
  showBreak: boolean
  style?: StyleProp<ViewStyle>
}

interface PaginationDotsProps {
  currentLabel: string
  onPageChange: (pageLabel: string) => void
  pages: readonly PaginationDotPage[]
  style?: StyleProp<ViewStyle>
}

interface PaginationLineProps {
  currentLabel: string
  onPageChange: (pageLabel: string) => void
  pageLabels: readonly string[]
  style?: StyleProp<ViewStyle>
}

function PaginationFace({ children }: PaginationFaceProps) {
  const looks = useLooks(describeLooks)
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return null
  }

  const isStringLabel = typeof children == 'string'

  if (isStringLabel) {
    return <Text style={looks.label}>{children}</Text>
  }

  return children
}

function PaginationStepFace({ children, fallback }: PaginationStepFaceProps) {
  const looks = useLooks(describeLooks)
  const isNarrow = useIsNarrowScreen()

  if (hasOwnWords(children)) {
    return <PaginationFace>{children}</PaginationFace>
  }

  // Our words do not fit beside the page numbers on a phone; the arrow stays.
  if (isNarrow) {
    return null
  }

  if (children == null) {
    return <Text style={looks.label}>{fallback}</Text>
  }

  return <PaginationFace>{children}</PaginationFace>
}

function hasOwnWords(children: ReactNode) {
  return children != null && children != ''
}

// A previous or next button with nothing but its arrow is a square like a page.
function useStepSize(
  children: ReactNode,
  size: PaginationLinkSize,
): PaginationLinkSize {
  const isNarrow = useIsNarrowScreen()

  if (isNarrow && hasOwnWords(children) == false) {
    return 'icon'
  }

  return size
}

function PaginationControl({
  children,
  onPress,
  isSelected,
  size,
  style,
  accessibilityLabel,
}: PaginationControlProps) {
  const looks = useLooks(describeLooks)
  const { stopRef, hasOwnMark } = useMarkStop(isSelected)
  const plate = pickLinkPlate(isSelected, hasOwnMark, looks)
  const sizeLook = pickLinkSize(size, looks)

  function pickPressLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.link, sizeLook, plate, looks.pressed, style]
    }

    return [looks.link, sizeLook, plate, style]
  }

  function handleLinkPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  const isLabelMissing = accessibilityLabel == null

  if (isLabelMissing) {
    return (
      <Pressable
        accessibilityRole="link"
        accessibilityState={{ selected: isSelected }}
        aria-current={isSelected && 'page'}
        onPress={handleLinkPress}
        ref={stopRef}
        style={pickPressLook}
      >
        {children}
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="link"
      accessibilityState={{ selected: isSelected }}
      aria-current={isSelected && 'page'}
      onPress={handleLinkPress}
      ref={stopRef}
      style={pickPressLook}
    >
      {children}
    </Pressable>
  )
}

export function Pagination({ children, style, entrance }: PaginationProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('pagination', englishWords)

  return (
    <Entrance preset={entrance} style={[looks.pagination, style]}>
      <View
        accessibilityLabel={words.pagination}
        role="navigation"
        style={[looks.pagination, style]}
      >
        {children}
      </View>
    </Entrance>
  )
}

export function PaginationContent({ children, style }: PaginationContentProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <TravellingMarkRoom
      markStyle={looks.outline}
      radius={design.radiusMedium}
      style={[looks.content, style]}
    >
      {children}
    </TravellingMarkRoom>
  )
}

export function PaginationItem({ children, style }: PaginationItemProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

export function PaginationLink({
  children,
  onPress,
  active: isActive,
  size = 'icon',
  style,
}: PaginationLinkProps) {
  const isSelected = isActive == true

  return (
    <PaginationControl
      isSelected={isSelected}
      onPress={onPress}
      size={size}
      style={style}
    >
      <PaginationFace>{children}</PaginationFace>
    </PaginationControl>
  )
}

export function PaginationPrevious({
  children,
  onPress,
  active: isActive,
  size = 'md',
  style,
}: PaginationLinkProps) {
  const isSelected = isActive == true
  const stepSize = useStepSize(children, size)
  const words = useWords('pagination', englishWords)

  return (
    <PaginationControl
      accessibilityLabel={words.goToPreviousPage}
      isSelected={isSelected}
      onPress={onPress}
      size={stepSize}
      style={style}
    >
      <ChevronLeftMark />
      <PaginationStepFace fallback={words.previous}>
        {children}
      </PaginationStepFace>
    </PaginationControl>
  )
}

export function PaginationNext({
  children,
  onPress,
  active: isActive,
  size = 'md',
  style,
}: PaginationLinkProps) {
  const isSelected = isActive == true
  const stepSize = useStepSize(children, size)
  const words = useWords('pagination', englishWords)

  return (
    <PaginationControl
      accessibilityLabel={words.goToNextPage}
      isSelected={isSelected}
      onPress={onPress}
      size={stepSize}
      style={style}
    >
      <PaginationStepFace fallback={words.next}>{children}</PaginationStepFace>
      <ChevronRightMark />
    </PaginationControl>
  )
}

export function PaginationEllipsis({ style }: PaginationEllipsisProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('pagination', englishWords)
  const barrierRef = useMarkBarrier()

  return (
    <View
      accessibilityLabel={words.morePages}
      accessible={true}
      ref={barrierRef}
      style={[looks.ellipsis, style]}
    >
      <EllipsisMark />
    </View>
  )
}

function PaginationShell({
  children,
  isFramed,
  justify,
  style,
}: PaginationShellProps) {
  const looks = useLooks(describeLooks)
  const shellLook = pickShell(isFramed, looks)
  const rowAlign = pickJustify(justify, looks)

  return <View style={[shellLook, rowAlign, style]}>{children}</View>
}

function BreakMark({ showsBreak }: BreakMarkProps) {
  const isBreakHidden = showsBreak == false

  if (isBreakHidden) {
    return null
  }

  return (
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
  )
}

function NumberedPageLink({
  currentLabel,
  onPickPage,
  pageLabel,
}: NumberedPageLinkProps) {
  function handlePagePress() {
    const isMissingPick = onPickPage == null

    if (isMissingPick) {
      return
    }

    onPickPage(pageLabel)
  }

  const isCurrent = pageLabel == currentLabel

  return (
    <PaginationItem>
      <PaginationLink active={isCurrent} onPress={handlePagePress}>
        {pageLabel}
      </PaginationLink>
    </PaginationItem>
  )
}

function TrailingPage({
  currentLabel,
  onPickPage,
  pageLabels,
  showsBreak,
}: TrailingPageProps) {
  const trailingLabel = readTrailingLabel(pageLabels, showsBreak)
  const isTrailingMissing = trailingLabel == null

  if (isTrailingMissing) {
    return null
  }

  return (
    <NumberedPageLink
      currentLabel={currentLabel}
      onPickPage={onPickPage}
      pageLabel={trailingLabel}
    />
  )
}

function PageLinks({
  currentLabel,
  onPickPage,
  pageLabels,
  showsBreak,
}: PageLinksProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function showNumberedPage(pageLabel: string) {
    return (
      <NumberedPageLink
        currentLabel={currentLabel}
        key={pageLabel}
        onPickPage={onPickPage}
        pageLabel={pageLabel}
      />
    )
  }

  const isNarrow = useIsNarrowScreen()
  const leadingLabels = readLeadingLabels({
    currentLabel,
    pageLabels,
    showsBreak,
  })
  const leadingPages = leadingLabels.map(showNumberedPage)

  return (
    <TravellingMarkRoom
      markStyle={looks.outline}
      radius={design.radiusMedium}
      style={[looks.pageLinks, isNarrow && looks.closeTogether]}
    >
      {leadingPages}

      <BreakMark showsBreak={showsBreak} />

      <TrailingPage
        currentLabel={currentLabel}
        onPickPage={onPickPage}
        pageLabels={pageLabels}
        showsBreak={showsBreak}
      />
    </TravellingMarkRoom>
  )
}

function JoinedLeadingMark({ isLast, isWide }: JoinedMarkProps) {
  const isPageNumber = isWide == false

  if (isPageNumber) {
    return null
  }

  const isNextButton = isLast

  if (isNextButton) {
    return null
  }

  return <ChevronLeftMark />
}

function JoinedTrailingMark({ isLast, isWide }: JoinedMarkProps) {
  const isPageNumber = isWide == false

  if (isPageNumber) {
    return null
  }

  const isPreviousButton = isLast == false

  if (isPreviousButton) {
    return null
  }

  return <ChevronRightMark />
}

function JoinedCell({
  isCurrent,
  isLast,
  isWide,
  label,
  onPress,
}: JoinedCellProps) {
  const looks = useLooks(describeLooks)
  const edgeLook = pickJoinedEdge(isLast, looks)
  const widthLook = pickJoinedWidth(isWide, looks)
  const { stopRef, hasOwnMark } = useMarkStop(
    isCurrent,
    <View style={[looks.joinedCell, widthLook, edgeLook]}>
      <Text style={[looks.label, looks.joinedLabelCurrent]}>{label}</Text>
    </View>,
  )
  const fillLook = pickJoinedFill(hasOwnMark, looks)
  const labelLook = pickJoinedLabel(hasOwnMark, looks)
  const isNarrow = useIsNarrowScreen()
  // On a phone the words stay and the arrows make room for them.
  const hasArrow = isWide && isNarrow == false
  const cellLook = [
    looks.joinedCell,
    widthLook,
    isWide && isNarrow && looks.joinedCellWideOnPhone,
    fillLook,
    edgeLook,
  ]

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      aria-current={isCurrent && 'page'}
      onPress={onPress}
      ref={stopRef}
      style={cellLook}
    >
      <JoinedLeadingMark isLast={isLast} isWide={hasArrow} />
      <Text style={[looks.label, labelLook]}>{label}</Text>
      <JoinedTrailingMark isLast={isLast} isWide={hasArrow} />
    </Pressable>
  )
}

function PaginationDotButton({
  isCurrent,
  onPickPage,
  pageLabel,
}: PaginationDotButtonProps) {
  const looks = useLooks(describeLooks)

  function handleDotPress() {
    onPickPage(pageLabel)
  }

  const { stopRef, hasOwnMark } = useMarkStop(isCurrent)
  const markLook = pickDotMark(hasOwnMark, looks)

  return (
    <Pressable
      accessibilityLabel={pageLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      aria-current={isCurrent && 'page'}
      onPress={handleDotPress}
      style={looks.dotHit}
    >
      <View accessible={false} ref={stopRef} style={[looks.dot, markLook]} />
    </Pressable>
  )
}

function PaginationLineSegment({
  isCurrent,
  onPickPage,
  pageLabel,
}: PaginationLineSegmentProps) {
  const looks = useLooks(describeLooks)

  function handleSegmentPress() {
    onPickPage(pageLabel)
  }

  const { stopRef, hasOwnMark } = useMarkStop(isCurrent)
  const markLook = pickLineMark(hasOwnMark, looks)

  return (
    <Pressable
      accessibilityLabel={pageLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isCurrent }}
      aria-current={isCurrent && 'page'}
      onPress={handleSegmentPress}
      style={looks.lineHit}
    >
      <View
        accessible={false}
        ref={stopRef}
        style={[looks.lineMark, markLook]}
      />
    </Pressable>
  )
}

export function PaginationNumbered({
  currentLabel,
  framed: isFramed,
  nextLabel,
  onPageChange,
  pageLabels,
  previousLabel,
  showBreak: showsBreak,
  style,
}: PaginationNumberedProps) {
  const looks = useLooks(describeLooks)
  const isNarrow = useIsNarrowScreen()
  const picking = {
    currentLabel,
    onPickPage: onPageChange,
    pageLabels,
    hasHiddenPages: showsBreak,
  }
  let previousWords = previousLabel
  let nextWords = nextLabel

  // No words fit beside the page numbers on a phone; the arrows stay.
  if (isNarrow) {
    previousWords = ''
    nextWords = ''
  }

  function handlePreviousPress() {
    pickNeighborPage(picking, 'earlier')
  }

  function handleNextPress() {
    pickNeighborPage(picking, 'later')
  }

  return (
    <PaginationShell
      isFramed={isFramed}
      justify="between"
      style={[isNarrow && looks.closeTogether, style]}
    >
      <PaginationItem>
        <PaginationPrevious onPress={handlePreviousPress}>
          {previousWords}
        </PaginationPrevious>
      </PaginationItem>

      <PageLinks
        currentLabel={currentLabel}
        onPickPage={onPageChange}
        pageLabels={pageLabels}
        showsBreak={showsBreak}
      />

      <PaginationItem>
        <PaginationNext onPress={handleNextPress}>{nextWords}</PaginationNext>
      </PaginationItem>
    </PaginationShell>
  )
}

export function PaginationMinimal({
  align,
  caption,
  framed: isFramed,
  nextLabel,
  onNextPress,
  onPreviousPress,
  previousLabel,
  style,
}: PaginationMinimalProps) {
  const looks = useLooks(describeLooks)
  const isNarrow = useIsNarrowScreen()

  return (
    <PaginationShell
      isFramed={isFramed}
      justify={align}
      style={[isNarrow && looks.closeTogether, style]}
    >
      <PaginationItem>
        <PaginationPrevious onPress={onPreviousPress}>
          {previousLabel}
        </PaginationPrevious>
      </PaginationItem>

      <Text style={looks.caption}>{caption}</Text>

      <PaginationItem>
        <PaginationNext onPress={onNextPress}>{nextLabel}</PaginationNext>
      </PaginationItem>
    </PaginationShell>
  )
}

export function PaginationButtonGroup({
  align,
  currentLabel,
  nextLabel,
  onPageChange,
  pageLabels,
  previousLabel,
  style,
}: PaginationButtonGroupProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const picking = {
    currentLabel,
    onPickPage: onPageChange,
    pageLabels,
    hasHiddenPages: false,
  }

  function handlePreviousPress() {
    pickNeighborPage(picking, 'earlier')
  }

  function handleNextPress() {
    pickNeighborPage(picking, 'later')
  }

  function showJoinedPage(pageLabel: string) {
    const isCurrent = pageLabel == currentLabel

    function handlePagePress() {
      if (onPageChange == null) {
        return
      }

      onPageChange(pageLabel)
    }

    return (
      <JoinedCell
        isCurrent={isCurrent}
        isLast={false}
        isWide={false}
        key={pageLabel}
        label={pageLabel}
        onPress={handlePagePress}
      />
    )
  }

  const joinedPages = pageLabels.map(showJoinedPage)

  return (
    <PaginationShell isFramed={false} justify={align} style={style}>
      <TravellingMarkRoom
        inFront={true}
        joined={true}
        markStyle={looks.joinedCellCurrent}
        radius={design.radiusMedium}
        style={looks.joined}
      >
        <JoinedCell
          isCurrent={false}
          isLast={false}
          isWide={true}
          label={previousLabel}
          onPress={handlePreviousPress}
        />

        {joinedPages}

        <JoinedCell
          isCurrent={false}
          isLast={true}
          isWide={true}
          label={nextLabel}
          onPress={handleNextPress}
        />
      </TravellingMarkRoom>
    </PaginationShell>
  )
}

export function PaginationAdvanced({
  caption,
  currentLabel,
  centered: isCentered,
  nextLabel,
  onPageChange,
  pageLabels,
  previousLabel,
  showBreak: showsBreak,
  style,
}: PaginationAdvancedProps) {
  const looks = useLooks(describeLooks)
  const justify = pickAdvancedJustify(isCentered)
  const picking = {
    currentLabel,
    onPickPage: onPageChange,
    pageLabels,
    hasHiddenPages: showsBreak,
  }

  function handlePreviousPress() {
    pickNeighborPage(picking, 'earlier')
  }

  function handleNextPress() {
    pickNeighborPage(picking, 'later')
  }

  return (
    <PaginationShell isFramed={true} justify={justify} style={style}>
      <Text style={looks.caption}>{caption}</Text>

      <View style={looks.cluster}>
        <PaginationItem>
          <PaginationPrevious onPress={handlePreviousPress}>
            {previousLabel}
          </PaginationPrevious>
        </PaginationItem>

        <PageLinks
          currentLabel={currentLabel}
          onPickPage={onPageChange}
          pageLabels={pageLabels}
          showsBreak={showsBreak}
        />

        <PaginationItem>
          <PaginationNext onPress={handleNextPress}>{nextLabel}</PaginationNext>
        </PaginationItem>
      </View>
    </PaginationShell>
  )
}

export function PaginationDots({
  currentLabel,
  onPageChange,
  pages,
  style,
}: PaginationDotsProps) {
  const looks = useLooks(describeLooks)

  function showDot(dotPage: PaginationDotPage) {
    const isCurrent = dotPage.label == currentLabel

    return (
      <PaginationDotButton
        isCurrent={isCurrent}
        key={dotPage.label}
        onPickPage={onPageChange}
        pageLabel={dotPage.label}
      />
    )
  }

  const dots = pages.map(showDot)
  const currentCaption = readCurrentCaption(pages, currentLabel)

  return (
    <View style={[looks.dotsColumn, style]}>
      <TravellingMarkRoom
        inFront={true}
        markStyle={looks.dotCurrent}
        radius={dotRadius}
        style={looks.dotsRow}
      >
        {dots}
      </TravellingMarkRoom>

      <Text style={looks.caption}>{currentCaption}</Text>
    </View>
  )
}

export function PaginationLine({
  currentLabel,
  onPageChange,
  pageLabels,
  style,
}: PaginationLineProps) {
  const looks = useLooks(describeLooks)

  function showSegment(pageLabel: string) {
    const isCurrent = pageLabel == currentLabel

    return (
      <PaginationLineSegment
        isCurrent={isCurrent}
        key={pageLabel}
        onPickPage={onPageChange}
        pageLabel={pageLabel}
      />
    )
  }

  const segments = pageLabels.map(showSegment)

  return (
    <TravellingMarkRoom
      inFront={true}
      markStyle={looks.lineCurrent}
      radius={lineRadius}
      style={[looks.lineRow, style]}
    >
      {segments}
    </TravellingMarkRoom>
  )
}

function useIsNarrowScreen() {
  const viewport = useWindowDimensions()

  return viewport.width < NARROW_SCREEN_WIDTH
}

const NARROW_SCREEN_WIDTH = 480
const linkBorderWidth = 1
const dotSide = 8
const dotRadius = 4
const lineThickness = 4
const lineRadius = 2
const lineFlex = 1
const squareCellPadding = 0
const joinedLastBorderWidth = 0

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    pagination: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    link: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.6,
    },
    sizeIcon: {
      width: design.controlHeight,
    },
    sizeDefault: {
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    outline: {
      backgroundColor: design.background,
      borderWidth: linkBorderWidth,
      borderColor: design.border,
    },
    // Keeps the room of the border, so nothing beside it moves.
    awaitedOutline: {
      borderWidth: linkBorderWidth,
      borderColor: design.transparent,
    },
    ghost: {
      backgroundColor: design.transparent,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    ellipsis: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plainRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    card: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      borderTopWidth: linkBorderWidth,
      borderTopColor: design.border,
      paddingHorizontal: design.dialogPadding,
      paddingVertical: design.dialogGap,
    },
    spread: {
      justifyContent: 'space-between',
    },
    alignStart: {
      justifyContent: 'flex-start',
    },
    alignCenter: {
      justifyContent: 'center',
    },
    alignEnd: {
      justifyContent: 'flex-end',
    },
    cluster: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    // Pages that do not fit in one line go on in the next one.
    pageLinks: {
      flexDirection: 'row',
      flexShrink: 1,
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    // On a phone the squares touch, so more of them stand in one line.
    closeTogether: {
      gap: 0,
    },
    caption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    joined: {
      flexDirection: 'row',
      alignItems: 'stretch',
      borderWidth: linkBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    joinedCell: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      ...drawInsideRing(0),
    },
    joinedCellWide: {
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    joinedCellWideOnPhone: {
      paddingHorizontal: design.actionGap,
    },
    joinedCellPage: {
      width: design.controlHeight,
      paddingHorizontal: squareCellPadding,
    },
    joinedCellRest: {
      backgroundColor: design.transparent,
    },
    joinedCellCurrent: {
      backgroundColor: design.primary,
      outlineColor: design.primaryForeground,
    },
    joinedLabelRest: {
      color: design.foreground,
    },
    joinedLabelCurrent: {
      color: design.primaryForeground,
    },
    joinedCellOpen: {
      borderRightWidth: linkBorderWidth,
      borderRightColor: design.border,
    },
    joinedCellLast: {
      borderRightWidth: joinedLastBorderWidth,
    },
    dotsColumn: {
      width: '100%',
      alignItems: 'center',
      gap: design.actionGap,
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    dotHit: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dot: {
      width: dotSide,
      height: dotSide,
      borderRadius: dotRadius,
    },
    dotCurrent: {
      backgroundColor: design.primary,
    },
    dotRest: {
      backgroundColor: design.border,
    },
    lineRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    lineHit: {
      flex: lineFlex,
      height: design.controlHeightExtraSmall,
      justifyContent: 'center',
    },
    lineMark: {
      height: lineThickness,
      borderRadius: lineRadius,
      alignSelf: 'stretch',
    },
    lineCurrent: {
      backgroundColor: design.primary,
    },
    lineRest: {
      backgroundColor: design.border,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickLinkSize(size: PaginationLinkSize, looks: Looks): ViewStyle {
  switch (size) {
    case 'icon':
      return looks.sizeIcon

    case 'md':
      return looks.sizeDefault
  }
}

function pickLinkPlate(
  isSelected: boolean,
  hasOwnMark: boolean,
  looks: Looks,
): ViewStyle {
  if (hasOwnMark) {
    return looks.outline
  }

  if (isSelected) {
    return looks.awaitedOutline
  }

  return looks.ghost
}

function pickShell(isFramed: boolean, looks: Looks): ViewStyle {
  const isCard = isFramed

  if (isCard) {
    return looks.card
  }

  return looks.plainRow
}

function pickJustify(justify: PaginationJustify, looks: Looks): ViewStyle {
  switch (justify) {
    case 'start':
      return looks.alignStart

    case 'center':
      return looks.alignCenter

    case 'end':
      return looks.alignEnd

    case 'between':
      return looks.spread
  }
}

function pickAdvancedJustify(isCentered: boolean): PaginationJustify {
  const isInTheCenter = isCentered

  if (isInTheCenter) {
    return 'center'
  }

  return 'between'
}

function pickJoinedFill(isCurrent: boolean, looks: Looks): ViewStyle {
  const isSelected = isCurrent

  if (isSelected) {
    return looks.joinedCellCurrent
  }

  return looks.joinedCellRest
}

function pickJoinedEdge(isLast: boolean, looks: Looks): ViewStyle {
  const isEnding = isLast

  if (isEnding) {
    return looks.joinedCellLast
  }

  return looks.joinedCellOpen
}

function pickJoinedWidth(isWide: boolean, looks: Looks): ViewStyle {
  const isTextButton = isWide

  if (isTextButton) {
    return looks.joinedCellWide
  }

  return looks.joinedCellPage
}

function pickJoinedLabel(isCurrent: boolean, looks: Looks) {
  const isSelected = isCurrent

  if (isSelected) {
    return looks.joinedLabelCurrent
  }

  return looks.joinedLabelRest
}

function pickDotMark(isCurrent: boolean, looks: Looks): ViewStyle {
  const isSelected = isCurrent

  if (isSelected) {
    return looks.dotCurrent
  }

  return looks.dotRest
}

function pickLineMark(isCurrent: boolean, looks: Looks): ViewStyle {
  const isSelected = isCurrent

  if (isSelected) {
    return looks.lineCurrent
  }

  return looks.lineRest
}

export function readLeadingLabels({
  currentLabel,
  pageLabels,
  showsBreak,
}: LeadingPages): readonly string[] {
  const isBreakHidden = showsBreak == false

  if (isBreakHidden) {
    return pageLabels
  }

  const lastIndex = pageLabels.length - 1
  const leadingLabels = pageLabels.slice(0, lastIndex)

  if (pageLabels.includes(currentLabel)) {
    return leadingLabels
  }

  if (isBetweenTheEnds(currentLabel, pageLabels) == false) {
    return leadingLabels
  }

  // A hidden page is shown with the pages before it, in the same room.
  const firstPage = Number(pageLabels.at(0))
  const pageInTheRoom = Number(currentLabel) - leadingLabels.length + 1
  const firstShownPage = Math.max(firstPage, pageInTheRoom)

  return leadingLabels.map(function toShownPage(_pageLabel, place) {
    return String(firstShownPage + place)
  })
}

// Only numbered pages can be counted through. Other names stay as they are.
function isBetweenTheEnds(
  pageLabel: string,
  pageLabels: readonly string[],
): boolean {
  const page = Number(pageLabel)
  const firstPage = Number(pageLabels.at(0))
  const lastPage = Number(pageLabels.at(-1))

  return Number.isInteger(page) && page >= firstPage && page <= lastPage
}

function readTrailingLabel(
  pageLabels: readonly string[],
  showsBreak: boolean,
): string | null {
  const isBreakHidden = showsBreak == false

  if (isBreakHidden) {
    return null
  }

  const lastIndex = pageLabels.length - 1
  const trailingLabel = pageLabels[lastIndex]
  const isTrailingMissing = trailingLabel == null

  if (isTrailingMissing) {
    return null
  }

  return trailingLabel
}

function shiftPageIndex(
  currentIndex: number,
  direction: PageDirection,
): number {
  const pageStep = 1
  const earlierIndex = currentIndex - pageStep
  const isEarlier = direction == 'earlier'

  if (isEarlier) {
    return earlierIndex
  }

  const laterIndex = currentIndex + pageStep

  return laterIndex
}

function readNeighborLabel(
  pageLabels: readonly string[],
  currentLabel: string,
  direction: PageDirection,
): string | null {
  const currentIndex = pageLabels.indexOf(currentLabel)
  const isMissing = currentIndex == -1

  if (isMissing) {
    return null
  }

  const neighborIndex = shiftPageIndex(currentIndex, direction)
  const neighborLabel = pageLabels[neighborIndex]
  const isNeighborMissing = neighborLabel == null

  if (isNeighborMissing) {
    return null
  }

  return neighborLabel
}

function readNeighborPage(
  picking: PagePicking,
  direction: PageDirection,
): string | null {
  const { currentLabel, hasHiddenPages, pageLabels } = picking
  const isCounted = hasHiddenPages && isBetweenTheEnds(currentLabel, pageLabels)

  if (isCounted == false) {
    return readNeighborLabel(pageLabels, currentLabel, direction)
  }

  const neighborNumber = shiftPageIndex(Number(currentLabel), direction)
  const neighborLabel = String(neighborNumber)

  if (isBetweenTheEnds(neighborLabel, pageLabels) == false) {
    return null
  }

  return neighborLabel
}

// Does nothing before the first page and after the last one.
function pickNeighborPage(picking: PagePicking, direction: PageDirection) {
  const { onPickPage } = picking
  const neighborLabel = readNeighborPage(picking, direction)

  if (neighborLabel == null || onPickPage == null) {
    return
  }

  onPickPage(neighborLabel)
}

function readCurrentCaption(
  pages: readonly PaginationDotPage[],
  currentLabel: string,
): string {
  for (const dotPage of pages) {
    const isCurrent = dotPage.label == currentLabel

    if (isCurrent) {
      return dotPage.caption
    }
  }

  throw new Error('Missing pagination caption', { cause: currentLabel })
}

prepareLooks(describeLooks)
