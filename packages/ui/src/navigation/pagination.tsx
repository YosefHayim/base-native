import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { EllipsisIcon } from '../icons/single/ellipsis-glyph'
import { Entrance } from '../motion/entrance'
import { TravellingMarkRoom } from '../motion/travelling-mark'
import { Text } from '../words-and-labels/text'
import {
  GroupPageButton,
  GroupStepButton,
  PageStroke,
  type PaginationAdvancedProps,
  type PaginationAlign,
  type PaginationButtonGroupProps,
  PaginationControl,
  type PaginationDotsProps,
  type PaginationEllipsisProps,
  PaginationGap,
  PaginationLandmark,
  type PaginationLineProps,
  type PaginationLinkProps,
  type PaginationMinimalProps,
  type PaginationNumberedProps,
  type PaginationPartProps,
  type PaginationProps,
  type PaginationStepProps,
  pickNeighborPage,
  readNumberedRow,
  StepWords,
  useHasStepArrow,
  useStepSize,
  useStepSizeBesidePages,
} from './pagination-parts'

export { readLeadingLabels } from './pagination-parts'

// Pages stand on a line, and the ink on it runs as far as the person has come.
export function Pagination({ children, style, entrance }: PaginationProps) {
  const styles = useStyles(createStyles)

  return (
    <Entrance preset={entrance} style={styles.fullWidth}>
      <PaginationLandmark style={[styles.pagination, style]}>
        {children}
      </PaginationLandmark>
    </Entrance>
  )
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
      looks={styles}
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
  const styles = useStyles(createStyles)
  const stepSize = useStepSize(children, size)

  return (
    <PaginationControl
      direction="previous"
      isSelected={active}
      size={stepSize}
      looks={styles}
      style={style}
      onPress={onPress}
    >
      <ChevronLeftIcon width={16} />
      <StepWords direction="previous" size={stepSize} style={styles.words}>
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
  const styles = useStyles(createStyles)
  const stepSize = useStepSize(children, size)

  return (
    <PaginationControl
      direction="next"
      isSelected={active}
      size={stepSize}
      looks={styles}
      style={style}
      onPress={onPress}
    >
      <StepWords direction="next" size={stepSize} style={styles.words}>
        {children}
      </StepWords>
      <ChevronRightIcon width={16} />
    </PaginationControl>
  )
}

export function PaginationEllipsis({
  passed = false,
  style,
}: PaginationEllipsisProps) {
  const styles = useStyles(createStyles)

  return (
    <PaginationGap style={[styles.control, styles.square, style]}>
      <EllipsisIcon width={16} />
      <PageLine isInk={passed} />
    </PaginationGap>
  )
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

interface PageWordsProps {
  children: ReactNode
  isCurrent: boolean
}

// A number or a word gets the page's lettering. Anything else stays as it is.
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

interface PageRowProps {
  children: ReactNode
  justify: PaginationAlign | 'between'
  isFramed: boolean
  style: StyleProp<ViewStyle>
}

function PageRow({ children, justify, isFramed, style }: PageRowProps) {
  const styles = useStyles(createStyles)

  return (
    <PaginationLandmark
      style={[
        styles.row,
        pickJustifyLook(justify, styles),
        isFramed && styles.framedRow,
        style,
      ]}
    >
      {children}
    </PaginationLandmark>
  )
}

interface NumberedPagesProps {
  currentLabel: string
  pageLabels: readonly string[]
  showsBreak: boolean
  onPickPage: ((pageLabel: string) => void) | undefined
}

function NumberedPages({ onPickPage, ...pages }: NumberedPagesProps) {
  const styles = useStyles(createStyles)
  const { leadingLabels, lastLabel, currentPlace, hasBreak } =
    readNumberedRow(pages)

  function showPage(pageLabel: string, place: number) {
    return (
      <PaginationLink
        key={pageLabel}
        active={pageLabel == pages.currentLabel}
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

      {hasBreak && (
        <PaginationEllipsis passed={lastLabel == pages.currentLabel} />
      )}

      {lastLabel != null && showPage(lastLabel, leadingLabels.length)}
    </TravellingMarkRoom>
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

  return (
    <GroupPageButton
      isCurrent={isCurrent}
      label={label}
      looks={{
        groupPage: styles.groupPage,
        plate: styles.plate,
        pressed: styles.pressed,
      }}
      chosenFace={<GroupPageFace isCurrent isInk label={label} />}
      onPress={onPress}
    >
      <GroupPageFace
        isCurrent={isCurrent}
        isInk={isCurrent || isPassed}
        label={label}
      />
    </GroupPageButton>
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
  direction: 'previous' | 'next'
  label: string
  onPress: () => void
}

function GroupStep({ direction, label, onPress }: GroupStepProps) {
  const styles = useStyles(createStyles)
  const hasArrow = useHasStepArrow(label)
  const isPrevious = direction == 'previous'

  return (
    <GroupStepButton
      direction={direction}
      label={label}
      style={[
        styles.control,
        styles.groupStep,
        isPrevious && styles.groupStepBefore,
        isPrevious == false && styles.groupStepAfter,
      ]}
      pressedStyle={styles.pressed}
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
    </GroupStepButton>
  )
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
