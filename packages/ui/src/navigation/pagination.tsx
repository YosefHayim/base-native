import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useWords } from '../hooks/use-words'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { EllipsisIcon } from '../icons/single/ellipsis-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  TravellingMarkRoom,
  useMarkBarrier,
  useMarkStop,
} from '../motion/travelling-mark'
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

type PaginationLinkSize = 'icon' | 'md'
type PaginationAlign = 'start' | 'center' | 'end'
type PickPage = (pageLabel: string) => void

interface PaginationProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// Pages stand on a line, and the ink on it runs as far as the person has come.
export function Pagination({ children, style, entrance }: PaginationProps) {
  const styles = useStyles(createStyles)
  const words = useWords('pagination', englishWords)

  return (
    <Entrance preset={entrance} style={styles.fullWidth}>
      <View
        accessibilityLabel={words.pagination}
        role="navigation"
        style={[styles.pagination, style]}
      >
        {children}
      </View>
    </Entrance>
  )
}

interface PaginationPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function PaginationContent({ children, style }: PaginationPartProps) {
  const styles = useStyles(createStyles)

  return (
    <TravellingMarkRoom
      markStyle={styles.plate}
      radius={0}
      style={[styles.pages, style]}
    >
      {children}
    </TravellingMarkRoom>
  )
}

export function PaginationItem({ children, style }: PaginationPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.item, style]}>{children}</View>
}

interface PaginationStepProps {
  children?: ReactNode
  onPress?: (() => void) | undefined
  active?: boolean
  size?: PaginationLinkSize
  style?: StyleProp<ViewStyle>
}

interface PaginationLinkProps extends PaginationStepProps {
  // Comes before the current page, so the ink runs under it too.
  passed?: boolean
}

export function PaginationLink({
  children,
  onPress,
  active = false,
  passed = false,
  size = 'icon',
  style,
}: PaginationLinkProps) {
  const styles = useStyles(createStyles)

  return (
    <PaginationControl
      isSelected={active}
      size={size}
      style={[size == 'icon' && styles.numberRoom, style]}
      onPress={onPress}
    >
      <PageWords isCurrent={active}>{children}</PageWords>
      <PageLine isInk={active || passed} />
    </PaginationControl>
  )
}

export function PaginationPrevious({
  children,
  onPress,
  active = false,
  size = 'md',
  style,
}: PaginationStepProps) {
  const words = useWords('pagination', englishWords)
  const stepSize = useStepSize(children, size)

  return (
    <PaginationControl
      accessibilityLabel={words.goToPreviousPage}
      isSelected={active}
      size={stepSize}
      style={style}
      onPress={onPress}
    >
      <ChevronLeftIcon width={16} />
      <StepWords size={stepSize} usualWords={words.previous}>
        {children}
      </StepWords>
    </PaginationControl>
  )
}

export function PaginationNext({
  children,
  onPress,
  active = false,
  size = 'md',
  style,
}: PaginationStepProps) {
  const words = useWords('pagination', englishWords)
  const stepSize = useStepSize(children, size)

  return (
    <PaginationControl
      accessibilityLabel={words.goToNextPage}
      isSelected={active}
      size={stepSize}
      style={style}
      onPress={onPress}
    >
      <StepWords size={stepSize} usualWords={words.next}>
        {children}
      </StepWords>
      <ChevronRightIcon width={16} />
    </PaginationControl>
  )
}

interface PaginationEllipsisProps {
  // The current page comes after the pages it stands for.
  passed?: boolean
  style?: StyleProp<ViewStyle>
}

export function PaginationEllipsis({
  passed = false,
  style,
}: PaginationEllipsisProps) {
  const styles = useStyles(createStyles)
  const words = useWords('pagination', englishWords)
  const barrierRef = useMarkBarrier()

  return (
    <View
      ref={barrierRef}
      accessibilityLabel={words.morePages}
      role="img"
      style={[styles.control, styles.square, style]}
    >
      <EllipsisIcon width={16} />
      <PageLine isInk={passed} />
    </View>
  )
}

interface PaginationControlProps {
  children: ReactNode
  onPress: (() => void) | undefined
  isSelected: boolean
  size: PaginationLinkSize
  style: StyleProp<ViewStyle>
  accessibilityLabel?: string
}

function PaginationControl({
  children,
  onPress,
  isSelected,
  size,
  style,
  accessibilityLabel,
}: PaginationControlProps) {
  const styles = useStyles(createStyles)
  const { stopRef, hasOwnMark } = useMarkStop(isSelected)

  return (
    <Pressable
      ref={stopRef}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="link"
      aria-selected={isSelected}
      aria-current={isSelected && 'page'}
      style={function pickControlLook({ pressed }) {
        return [
          styles.control,
          size == 'icon' && styles.square,
          hasOwnMark && styles.plate,
          pressed && styles.pressed,
          style,
        ]
      }}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

interface PageWordsProps {
  children: ReactNode
  isCurrent: boolean
}

function PageWords({ children, isCurrent }: PageWordsProps) {
  const styles = useStyles(createStyles)

  if (typeof children != 'string' && typeof children != 'number') {
    return children
  }

  return (
    <Text
      numberOfLines={1}
      style={[styles.words, isCurrent == false && styles.quietWords]}
    >
      {children}
    </Text>
  )
}

interface PageLineProps {
  isInk: boolean
}

// Each page draws its own piece. Pages stand close together, so the pieces are
// one line in the first picture already, before anything is measured.
function PageLine({ isInk }: PageLineProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.line, isInk && styles.ink]} />
}

interface StepWordsProps {
  children: ReactNode
  usualWords: string
  size: PaginationLinkSize
}

function StepWords({ children, usualWords, size }: StepWordsProps) {
  const styles = useStyles(createStyles)

  if (size == 'icon') {
    return null
  }

  return (
    <Text numberOfLines={1} style={styles.words}>
      {children ?? usualWords}
    </Text>
  )
}

// An arrow without words is a square like a page. The app's own words always
// show, and ours leave a phone to the arrow alone.
function useStepSize(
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
function useStepSizeBesidePages(): PaginationLinkSize {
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

interface PageRowProps {
  children: ReactNode
  justify: PaginationAlign | 'between'
  isFramed: boolean
  style: StyleProp<ViewStyle>
}

function PageRow({ children, justify, isFramed, style }: PageRowProps) {
  const styles = useStyles(createStyles)
  const words = useWords('pagination', englishWords)

  return (
    <View
      accessibilityLabel={words.pagination}
      role="navigation"
      style={[
        styles.row,
        pickJustifyLook(justify, styles),
        isFramed && styles.framedRow,
        style,
      ]}
    >
      {children}
    </View>
  )
}

interface NumberedPagesProps extends LeadingPages {
  onPickPage: PickPage | undefined
}

function NumberedPages({
  currentLabel,
  onPickPage,
  pageLabels,
  showsBreak,
}: NumberedPagesProps) {
  const styles = useStyles(createStyles)
  const leadingLabels = readLeadingLabels({
    currentLabel,
    pageLabels,
    showsBreak,
  })
  const lastLabel = pageLabels.at(-1)
  const currentPlace = [...leadingLabels, lastLabel].indexOf(currentLabel)
  const hasBreak =
    showsBreak && isNextNumber(leadingLabels.at(-1), lastLabel) == false

  function showPage(pageLabel: string, place: number) {
    return (
      <PaginationLink
        key={pageLabel}
        active={pageLabel == currentLabel}
        passed={place < currentPlace}
        onPress={function pickThisPage() {
          onPickPage?.(pageLabel)
        }}
      >
        {pageLabel}
      </PaginationLink>
    )
  }

  return (
    <TravellingMarkRoom
      markStyle={styles.plate}
      radius={0}
      style={styles.numberedPages}
    >
      {leadingLabels.map(showPage)}

      {hasBreak && <PaginationEllipsis passed={lastLabel == currentLabel} />}

      {lastLabel != null && showPage(lastLabel, leadingLabels.length)}
    </TravellingMarkRoom>
  )
}

interface PaginationNumberedProps {
  currentLabel: string
  framed: boolean
  nextLabel: string
  onPageChange: PickPage
  pageLabels: readonly string[]
  previousLabel: string
  showBreak: boolean
  style?: StyleProp<ViewStyle>
}

export function PaginationNumbered({
  currentLabel,
  framed,
  nextLabel,
  onPageChange,
  pageLabels,
  previousLabel,
  showBreak,
  style,
}: PaginationNumberedProps) {
  const styles = useStyles(createStyles)
  const stepSize = useStepSizeBesidePages()
  const picking = {
    currentLabel,
    onPickPage: onPageChange,
    pageLabels,
    hasHiddenPages: showBreak,
  }

  return (
    <PageRow
      isFramed={framed}
      justify="between"
      style={[styles.stepsBesidePages, style]}
    >
      <PaginationPrevious
        size={stepSize}
        onPress={function pickPreviousPage() {
          pickNeighborPage(picking, 'previous')
        }}
      >
        {previousLabel}
      </PaginationPrevious>

      <NumberedPages
        currentLabel={currentLabel}
        pageLabels={pageLabels}
        showsBreak={showBreak}
        onPickPage={onPageChange}
      />

      <PaginationNext
        size={stepSize}
        onPress={function pickNextPage() {
          pickNeighborPage(picking, 'next')
        }}
      >
        {nextLabel}
      </PaginationNext>
    </PageRow>
  )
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

export function PaginationMinimal({
  align,
  caption,
  framed,
  nextLabel,
  onNextPress,
  onPreviousPress,
  previousLabel,
  style,
}: PaginationMinimalProps) {
  const styles = useStyles(createStyles)

  return (
    <PageRow isFramed={framed} justify={align} style={style}>
      <PaginationPrevious onPress={onPreviousPress}>
        {previousLabel}
      </PaginationPrevious>

      <View style={styles.captionOnLine}>
        <Text style={styles.words}>{caption}</Text>
        <PageLine isInk />
      </View>

      <PaginationNext onPress={onNextPress}>{nextLabel}</PaginationNext>
    </PageRow>
  )
}

interface PaginationButtonGroupProps {
  align: PaginationAlign
  currentLabel: string
  nextLabel: string
  onPageChange?: PickPage
  pageLabels: readonly string[]
  previousLabel: string
  style?: StyleProp<ViewStyle>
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
  const styles = useStyles(createStyles)
  const currentPlace = pageLabels.indexOf(currentLabel)
  const picking = {
    currentLabel,
    onPickPage: onPageChange,
    pageLabels,
    hasHiddenPages: false,
  }

  return (
    <PageRow isFramed={false} justify={align} style={style}>
      <View style={styles.group}>
        <GroupStep
          direction="previous"
          label={previousLabel}
          onPress={function pickPreviousPage() {
            pickNeighborPage(picking, 'previous')
          }}
        />

        <TravellingMarkRoom
          inFront
          joined
          markStyle={styles.plate}
          radius={0}
          style={styles.groupPages}
        >
          {pageLabels.map(function showPage(pageLabel, place) {
            return (
              <GroupPage
                key={pageLabel}
                isCurrent={pageLabel == currentLabel}
                isPassed={place < currentPlace}
                label={pageLabel}
                onPress={function pickThisPage() {
                  onPageChange?.(pageLabel)
                }}
              />
            )
          })}
        </TravellingMarkRoom>

        <GroupStep
          direction="next"
          label={nextLabel}
          onPress={function pickNextPage() {
            pickNeighborPage(picking, 'next')
          }}
        />
      </View>
    </PageRow>
  )
}

interface GroupPageProps {
  isCurrent: boolean
  isPassed: boolean
  label: string
  onPress: () => void
}

function GroupPage({ isCurrent, isPassed, label, onPress }: GroupPageProps) {
  const styles = useStyles(createStyles)
  const { stopRef, hasOwnMark } = useMarkStop(
    isCurrent,
    <GroupPageFace isCurrent isInk label={label} />,
  )

  return (
    <Pressable
      ref={stopRef}
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={isCurrent}
      aria-current={isCurrent && 'page'}
      style={function pickPageLook({ pressed }) {
        return [
          styles.groupPage,
          hasOwnMark && styles.plate,
          pressed && styles.pressed,
        ]
      }}
      onPress={onPress}
    >
      <GroupPageFace
        isCurrent={isCurrent}
        isInk={isCurrent || isPassed}
        label={label}
      />
    </Pressable>
  )
}

interface GroupPageFaceProps {
  isCurrent: boolean
  isInk: boolean
  label: string
}

function GroupPageFace({ isCurrent, isInk, label }: GroupPageFaceProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.groupPageFace}>
      <PageWords isCurrent={isCurrent}>{label}</PageWords>
      <PageLine isInk={isInk} />
    </View>
  )
}

interface GroupStepProps {
  direction: PageDirection
  label: string
  onPress: () => void
}

function GroupStep({ direction, label, onPress }: GroupStepProps) {
  const styles = useStyles(createStyles)
  const words = useWords('pagination', englishWords)
  const isNarrow = useIsNarrowWindow()
  const isPrevious = direction == 'previous'
  // On a phone the words say it alone.
  const hasArrow = isNarrow == false || label == ''
  let spokenLabel = label

  if (label == '') {
    spokenLabel = words.goToNextPage
  }

  if (label == '' && isPrevious) {
    spokenLabel = words.goToPreviousPage
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      style={function pickStepLook({ pressed }) {
        return [
          styles.control,
          styles.groupStep,
          isPrevious && styles.groupStepBefore,
          isPrevious == false && styles.groupStepAfter,
          pressed && styles.pressed,
        ]
      }}
      onPress={onPress}
    >
      {isPrevious && hasArrow && <ChevronLeftIcon width={16} />}
      {label != '' && (
        <Text numberOfLines={1} style={styles.words}>
          {label}
        </Text>
      )}
      {isPrevious == false && hasArrow && <ChevronRightIcon width={16} />}
      <PageLine isInk={false} />
    </Pressable>
  )
}

interface PaginationAdvancedProps {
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

export function PaginationAdvanced({
  caption,
  currentLabel,
  centered,
  nextLabel,
  onPageChange,
  pageLabels,
  previousLabel,
  showBreak,
  style,
}: PaginationAdvancedProps) {
  const styles = useStyles(createStyles)
  const stepSize = useStepSizeBesidePages()
  const picking = {
    currentLabel,
    onPickPage: onPageChange,
    pageLabels,
    hasHiddenPages: showBreak,
  }
  let justify: 'center' | 'between' = 'between'

  if (centered) {
    justify = 'center'
  }

  return (
    <PageRow isFramed justify={justify} style={style}>
      <Text style={[styles.words, styles.quietWords]}>{caption}</Text>

      <View style={styles.pagesWithSteps}>
        <PaginationPrevious
          size={stepSize}
          onPress={function pickPreviousPage() {
            pickNeighborPage(picking, 'previous')
          }}
        >
          {previousLabel}
        </PaginationPrevious>

        <NumberedPages
          currentLabel={currentLabel}
          pageLabels={pageLabels}
          showsBreak={showBreak}
          onPickPage={onPageChange}
        />

        <PaginationNext
          size={stepSize}
          onPress={function pickNextPage() {
            pickNeighborPage(picking, 'next')
          }}
        >
          {nextLabel}
        </PaginationNext>
      </View>
    </PageRow>
  )
}

interface PaginationDotPage {
  caption: string
  label: string
}

interface PaginationDotsProps {
  currentLabel: string
  onPageChange: PickPage
  pages: readonly PaginationDotPage[]
  style?: StyleProp<ViewStyle>
}

export function PaginationDots({
  currentLabel,
  onPageChange,
  pages,
  style,
}: PaginationDotsProps) {
  const styles = useStyles(createStyles)
  const currentPlace = pages.findIndex(function isCurrent(page) {
    return page.label == currentLabel
  })
  const currentPage = pages[currentPlace]

  return (
    <View style={[styles.dotPages, style]}>
      <View style={styles.dots}>
        {pages.map(function showDot({ label }, place) {
          return (
            <PageStroke
              key={label}
              isCurrent={place == currentPlace}
              label={label}
              style={styles.dotRoom}
              strokeStyle={[
                styles.dot,
                place <= currentPlace && styles.ink,
                place == currentPlace && styles.currentDot,
              ]}
              onPickPage={onPageChange}
            />
          )
        })}
      </View>

      {currentPage != null && (
        <Text style={[styles.words, styles.quietWords]}>
          {currentPage.caption}
        </Text>
      )}
    </View>
  )
}

interface PaginationLineProps {
  currentLabel: string
  onPageChange: PickPage
  pageLabels: readonly string[]
  style?: StyleProp<ViewStyle>
}

export function PaginationLine({
  currentLabel,
  onPageChange,
  pageLabels,
  style,
}: PaginationLineProps) {
  const styles = useStyles(createStyles)
  const currentPlace = pageLabels.indexOf(currentLabel)

  return (
    <View style={[styles.segments, style]}>
      {pageLabels.map(function showSegment(label, place) {
        return (
          <PageStroke
            key={label}
            isCurrent={place == currentPlace}
            label={label}
            style={styles.segmentRoom}
            strokeStyle={[styles.segment, place <= currentPlace && styles.ink]}
            onPickPage={onPageChange}
          />
        )
      })}
    </View>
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
function PageStroke({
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

type PageDirection = 'previous' | 'next'

interface PagePicking {
  currentLabel: string
  onPickPage: PickPage | undefined
  pageLabels: readonly string[]
  hasHiddenPages: boolean
}

function pickNeighborPage(picking: PagePicking, direction: PageDirection) {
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

function pickJustifyLook(justify: PageRowProps['justify'], styles: Styles) {
  switch (justify) {
    case 'start':
      return styles.fromStart

    case 'center':
      return styles.inTheMiddle

    case 'end':
      return styles.toTheEnd

    case 'between':
      return styles.spreadApart
  }
}

const NARROW_WINDOW_WIDTH = 480
const LINE_WIDTH = 2
const DOT_SIZE = 8
const CURRENT_DOT_WIDTH = 24
const SEGMENT_HEIGHT = 4

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // In a parent that puts everything in its middle too.
    fullWidth: {
      width: '100%',
    },
    pagination: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    pages: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      rowGap: design.actionGap,
    },
    item: {
      flexShrink: 0,
    },
    row: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
    },
    framedRow: {
      paddingTop: design.dialogGap,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    fromStart: {
      justifyContent: 'flex-start',
    },
    inTheMiddle: {
      justifyContent: 'center',
    },
    toTheEnd: {
      justifyContent: 'flex-end',
    },
    spreadApart: {
      justifyContent: 'space-between',
    },
    // Only the pages between the two arrows go on in a second row.
    stepsBesidePages: {
      flexWrap: 'nowrap',
    },
    numberedPages: {
      flexShrink: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      rowGap: design.actionGap,
    },
    pagesWithSteps: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    control: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      paddingHorizontal: design.actionGap,
    },
    square: {
      width: design.controlHeight,
      paddingHorizontal: 0,
    },
    // A square too, but a long number or large letters make it wider.
    numberRoom: {
      width: 'auto',
      minWidth: design.controlHeight,
      paddingHorizontal: design.captionGap,
    },
    plate: {
      backgroundColor: design.secondary,
    },
    pressed: {
      opacity: 0.6,
    },
    words: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    quietWords: {
      color: design.mutedForeground,
    },
    // A little under its neighbors, or a page on half a pixel leaves a gap.
    line: {
      position: 'absolute',
      start: -0.5,
      end: -0.5,
      bottom: 0,
      height: LINE_WIDTH,
      backgroundColor: design.border,
    },
    ink: {
      backgroundColor: design.foreground,
    },
    captionOnLine: {
      justifyContent: 'center',
      minHeight: design.controlHeight,
      paddingHorizontal: design.actionGap,
    },
    // Without a line of its own at the bottom, because it stands on one.
    group: {
      flexDirection: 'row',
      maxWidth: '100%',
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: design.border,
      borderTopStartRadius: design.radiusMedium,
      borderTopEndRadius: design.radiusMedium,
    },
    groupPages: {
      flexDirection: 'row',
    },
    groupPage: {
      minWidth: design.controlHeight,
      minHeight: design.controlHeight,
    },
    groupPageFace: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.captionGap,
    },
    groupStep: {
      flexShrink: 1,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderColor: design.border,
    },
    groupStepBefore: {
      borderEndWidth: 1,
    },
    groupStepAfter: {
      borderStartWidth: 1,
    },
    dotPages: {
      width: '100%',
      alignItems: 'center',
      gap: design.captionGap,
    },
    dots: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
    },
    dotRoom: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 24,
      height: design.controlHeightSmall,
      paddingHorizontal: 4,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: design.switchTrack,
    },
    currentDot: {
      width: CURRENT_DOT_WIDTH,
    },
    segments: {
      width: '100%',
      flexDirection: 'row',
      gap: design.captionGap,
    },
    segmentRoom: {
      flex: 1,
      justifyContent: 'center',
      height: design.controlHeightSmall,
    },
    segment: {
      height: SEGMENT_HEIGHT,
      borderRadius: SEGMENT_HEIGHT / 2,
      backgroundColor: design.border,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

prepareStyles(createStyles)
