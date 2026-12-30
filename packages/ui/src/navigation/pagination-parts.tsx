import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { useMarkBarrier, useMarkStop } from '../motion/travelling-mark'
import { Text } from '../words-and-labels/text'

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

export type PaginationLinkSize = 'icon' | 'md'
export type PaginationAlign = 'start' | 'center' | 'end'
type PageDirection = 'previous' | 'next'
type PickPage = (pageLabel: string) => void

export interface PaginationProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface PaginationPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface PaginationStepProps {
  children?: ReactNode
  onPress?: (() => void) | undefined
  active?: boolean
  size?: PaginationLinkSize
  style?: StyleProp<ViewStyle>
}

export interface PaginationLinkProps extends PaginationStepProps {
  // Comes before the current page, so the ink runs under it too.
  passed?: boolean
}

export interface PaginationEllipsisProps {
  // The current page comes after the pages it stands for.
  passed?: boolean
  style?: StyleProp<ViewStyle>
}

export interface PaginationNumberedProps {
  currentLabel: string
  framed: boolean
  nextLabel: string
  onPageChange: PickPage
  pageLabels: readonly string[]
  previousLabel: string
  showBreak: boolean
  style?: StyleProp<ViewStyle>
}

export interface PaginationMinimalProps {
  align: PaginationAlign
  caption: string
  framed: boolean
  nextLabel: string
  onNextPress?: () => void
  onPreviousPress?: () => void
  previousLabel: string
  style?: StyleProp<ViewStyle>
}

export interface PaginationButtonGroupProps {
  align: PaginationAlign
  currentLabel: string
  nextLabel: string
  onPageChange?: PickPage
  pageLabels: readonly string[]
  previousLabel: string
  style?: StyleProp<ViewStyle>
}

export interface PaginationAdvancedProps {
  caption: string
  currentLabel: string
  centered: boolean
  nextLabel: string
  onPageChange?: PickPage
  pageLabels: readonly string[]
  previousLabel: string
  showBreak: boolean
  style?: StyleProp<ViewStyle>
}

interface PaginationDotPage {
  caption: string
  label: string
}

export interface PaginationDotsProps {
  currentLabel: string
  onPageChange: PickPage
  pages: readonly PaginationDotPage[]
  style?: StyleProp<ViewStyle>
}

export interface PaginationLineProps {
  currentLabel: string
  onPageChange: PickPage
  pageLabels: readonly string[]
  style?: StyleProp<ViewStyle>
}

// The part of the screen that a screen reader knows as the pages.
export function PaginationLandmark({ children, style }: PaginationPartProps) {
  const words = useWords('pagination', englishWords)

  return (
    <View accessibilityLabel={words.pagination} role="navigation" style={style}>
      {children}
    </View>
  )
}

interface ControlLooks {
  control: ViewStyle
  square: ViewStyle
  plate: ViewStyle
  pressed: ViewStyle
}

interface PaginationControlProps {
  children: ReactNode
  onPress: (() => void) | undefined
  isSelected: boolean
  size: PaginationLinkSize
  looks: ControlLooks
  style: StyleProp<ViewStyle>
  // A step to the page beside this one is named for a screen reader.
  direction?: PageDirection
}

export function PaginationControl({
  children,
  onPress,
  isSelected,
  size,
  looks,
  style,
  direction,
}: PaginationControlProps) {
  const words = useWords('pagination', englishWords)
  const { stopRef, hasOwnMark } = useMarkStop(isSelected)
  let spokenLabel: string | undefined

  if (direction == 'previous') {
    spokenLabel = words.goToPreviousPage
  }

  if (direction == 'next') {
    spokenLabel = words.goToNextPage
  }

  return (
    <Pressable
      ref={stopRef}
      accessibilityLabel={spokenLabel}
      accessibilityRole="link"
      aria-selected={isSelected}
      aria-current={isSelected && 'page'}
      style={function pickControlLook({ pressed }) {
        return [
          looks.control,
          size == 'icon' && looks.square,
          hasOwnMark && looks.plate,
          pressed && looks.pressed,
          style,
        ]
      }}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

interface StepWordsProps {
  children: ReactNode
  direction: PageDirection
  size: PaginationLinkSize
  style: StyleProp<TextStyle>
}

export function StepWords({
  children,
  direction,
  size,
  style,
}: StepWordsProps) {
  const words = useWords('pagination', englishWords)

  if (size == 'icon') {
    return null
  }

  return (
    <Text numberOfLines={1} style={style}>
      {children ?? words[direction]}
    </Text>
  )
}

// An arrow without words is a square like a page. The app's own words always
// show, and ours leave a phone to the arrow alone.
export function useStepSize(
  children: ReactNode,
  size: PaginationLinkSize,
): PaginationLinkSize {
  const isNarrow = useIsNarrowWindow()

  if (children == '' || (children == null && isNarrow)) {
    return 'icon'
  }

  return size
}

// On a phone the numbers need the room, so the steps beside them are arrows.
export function useStepSizeBesidePages(): PaginationLinkSize {
  const isNarrow = useIsNarrowWindow()

  if (isNarrow) {
    return 'icon'
  }

  return 'md'
}

function useIsNarrowWindow(): boolean {
  const { width } = useWindowDimensions()

  return width < NARROW_WINDOW_WIDTH
}

// On a phone the words of a step say it alone.
export function useHasStepArrow(label: string): boolean {
  const isNarrow = useIsNarrowWindow()

  return isNarrow == false || label == ''
}

interface PaginationGapProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
}

// The pages that are not shown. The gliding mark does not cross them.
export function PaginationGap({ children, style }: PaginationGapProps) {
  const words = useWords('pagination', englishWords)
  const barrierRef = useMarkBarrier()

  return (
    <View
      ref={barrierRef}
      accessibilityLabel={words.morePages}
      role="img"
      style={style}
    >
      {children}
    </View>
  )
}

interface GroupPageButtonProps {
  children: ReactNode
  // What the gliding mark shows while it is on this page.
  chosenFace: ReactNode
  isCurrent: boolean
  label: string
  looks: Omit<ControlLooks, 'control' | 'square'> & { groupPage: ViewStyle }
  onPress: () => void
}

export function GroupPageButton({
  children,
  chosenFace,
  isCurrent,
  label,
  looks,
  onPress,
}: GroupPageButtonProps) {
  const { stopRef, hasOwnMark } = useMarkStop(isCurrent, chosenFace)

  return (
    <Pressable
      ref={stopRef}
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={isCurrent}
      aria-current={isCurrent && 'page'}
      style={function pickPageLook({ pressed }) {
        return [
          looks.groupPage,
          hasOwnMark && looks.plate,
          pressed && looks.pressed,
        ]
      }}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

interface GroupStepButtonProps {
  children: ReactNode
  direction: PageDirection
  label: string
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  onPress: () => void
}

export function GroupStepButton({
  children,
  direction,
  label,
  style,
  pressedStyle,
  onPress,
}: GroupStepButtonProps) {
  const words = useWords('pagination', englishWords)
  let spokenLabel = label

  if (label == '') {
    spokenLabel = words.goToNextPage
  }

  if (label == '' && direction == 'previous') {
    spokenLabel = words.goToPreviousPage
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      style={function pickStepLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

interface PageStrokeProps {
  isCurrent: boolean
  label: string
  onPickPage: PickPage
  style: StyleProp<ViewStyle>
  strokeStyle: StyleProp<ViewStyle>
}

// A page without a number: a dot or a piece of line with room for a finger.
export function PageStroke({
  isCurrent,
  label,
  onPickPage,
  style,
  strokeStyle,
}: PageStrokeProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={isCurrent}
      aria-current={isCurrent && 'page'}
      style={style}
      onPress={function pickThisPage() {
        onPickPage(label)
      }}
    >
      <View style={strokeStyle} />
    </Pressable>
  )
}

interface LeadingPages {
  currentLabel: string
  pageLabels: readonly string[]
  // Three dots stand for the pages between the last two that are shown.
  showsBreak: boolean
}

// Which pages a numbered row shows, and where the three dots go.
export function readNumberedRow({
  currentLabel,
  pageLabels,
  showsBreak,
}: LeadingPages) {
  const leadingLabels = readLeadingLabels({
    currentLabel,
    pageLabels,
    showsBreak,
  })
  const lastLabel = pageLabels.at(-1)
  const currentPlace = [...leadingLabels, lastLabel].indexOf(currentLabel)
  const hasBreak =
    showsBreak && isNextNumber(leadingLabels.at(-1), lastLabel) == false

  return { leadingLabels, lastLabel, currentPlace, hasBreak }
}

// Every page but the last. When the current one is hidden behind the dots, the
// pages just before it show instead.
export function readLeadingLabels({
  currentLabel,
  pageLabels,
  showsBreak,
}: LeadingPages): readonly string[] {
  const leadingLabels = pageLabels.slice(0, -1)
  const isHidden = showsBreak && pageLabels.includes(currentLabel) == false

  if (isHidden == false || canCountPages(currentLabel, pageLabels) == false) {
    return leadingLabels
  }

  const pageCount = leadingLabels.length
  const firstPage = Number(pageLabels[0])
  const firstShown = Math.max(Number(currentLabel) - pageCount + 1, firstPage)

  return leadingLabels.map(function readShownLabel(_label, place) {
    return String(firstShown + place)
  })
}

// Only numbered pages can be counted through. Other names stay as they are.
function canCountPages(
  currentLabel: string,
  pageLabels: readonly string[],
): boolean {
  const current = Number(currentLabel)
  const first = Number(pageLabels[0])
  const last = Number(pageLabels.at(-1))

  return current >= first && current <= last
}

function isNextNumber(
  label: string | undefined,
  nextLabel: string | undefined,
) {
  return Number(label) + 1 == Number(nextLabel)
}

interface PagePicking {
  currentLabel: string
  onPickPage: PickPage | undefined
  pageLabels: readonly string[]
  hasHiddenPages: boolean
}

export function pickNeighborPage(
  picking: PagePicking,
  direction: PageDirection,
) {
  const neighborLabel = readNeighborLabel(picking, direction)

  if (neighborLabel != null) {
    picking.onPickPage?.(neighborLabel)
  }
}

// Nothing comes before the first page and after the last one.
function readNeighborLabel(
  { currentLabel, pageLabels, hasHiddenPages }: PagePicking,
  direction: PageDirection,
): string | null {
  let step = 1

  if (direction == 'previous') {
    step = -1
  }

  if (hasHiddenPages && canCountPages(currentLabel, pageLabels)) {
    const neighborLabel = String(Number(currentLabel) + step)

    if (canCountPages(neighborLabel, pageLabels)) {
      return neighborLabel
    }

    return null
  }

  const currentPlace = pageLabels.indexOf(currentLabel)

  if (currentPlace < 0) {
    return null
  }

  return pageLabels[currentPlace + step] ?? null
}

const NARROW_WINDOW_WIDTH = 480
