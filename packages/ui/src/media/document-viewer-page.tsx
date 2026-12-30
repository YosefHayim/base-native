import { type ReactNode, useState } from 'react'
import { I18nManager, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { DocumentHit, DocumentPage } from './document-viewer-rules'

export interface DrawnPage {
  page: DocumentPage
  pageNumber: number
  width: number
  height: number
  // One of the small pages, where few details can be seen.
  small: boolean
}

export type RenderPage = (drawnPage: DrawnPage) => ReactNode

interface PageSheetProps {
  drawnPage: DrawnPage
  renderPage: RenderPage | undefined
  hits: readonly DocumentHit[]
  shownHitId?: string | undefined
  // While somebody flies through the document, new pages stay paper.
  resting?: boolean
}

// The paper. The app draws on it, and the hits lie on top.
export function PageSheet({
  drawnPage,
  renderPage,
  hits,
  shownHitId,
  resting = true,
}: PageSheetProps) {
  const styles = useStyles(createStyles)
  const [isDrawn, setIsDrawn] = useState(resting)
  const { width, height } = drawnPage

  if (resting && isDrawn == false) {
    setIsDrawn(true)
  }

  const isPrinted = isDrawn && renderPage != null

  return (
    <View dir="ltr" style={[styles.paper, { width, height }]}>
      {isPrinted == false && <PaperLines height={height} width={width} />}
      {isPrinted && <View style={styles.fill}>{renderPage(drawnPage)}</View>}

      {hits.map(function showHit(hit) {
        return (
          <View
            key={hit.id}
            pointerEvents="none"
            style={[
              styles.hit,
              placeHit(hit, drawnPage),
              hit.id == shownHitId && styles.shownHit,
            ]}
          />
        )
      })}
    </View>
  )
}

interface PaperLinesProps {
  width: number
  height: number
}

// Quiet lines until the app may draw the page, so nobody sees an empty sheet.
function PaperLines({ width, height }: PaperLinesProps) {
  const styles = useStyles(createStyles)
  const lineHeight = Math.max(width * 0.014, 1)

  return (
    <View style={[styles.fill, { gap: height * 0.022, padding: width * 0.12 }]}>
      {LINE_WIDTHS.map(function showLine(lineWidth) {
        return (
          <View
            key={lineWidth}
            style={[styles.line, { width: lineWidth, height: lineHeight }]}
          />
        )
      })}
    </View>
  )
}

function placeHit(hit: DocumentHit, { width, height }: DrawnPage) {
  const { place } = hit
  const margin = width * 0.002
  const across = place.across * width - margin
  const hitLook = {
    top: place.down * height - margin,
    width: place.width * width + margin * 2,
    height: place.height * height + margin * 2,
  }

  // The words of a page stay where they are on a phone that reads from right to
  // left, so its end is the left of the paper.
  if (I18nManager.getConstants().isRTL) {
    return { ...hitLook, end: across }
  }

  return { ...hitLook, start: across }
}

const LINE_WIDTHS = [
  '46%',
  '100%',
  '97%',
  '99.5%',
  '94%',
  '99%',
  '62%',
  '98.5%',
  '96%',
  '99.8%',
  '98%',
  '38%',
] as const

// Paper is white in the dark too, and so are the lines and the marker on it.
const PAPER = '#ffffff'
const PAPER_LINE = '#ececef'
const MARKER = '#ffe89c'
const SHOWN_MARKER = '#ffc46b'
const SHOWN_EDGE = '#d97706'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    paper: {
      isolation: 'isolate',
      overflow: 'hidden',
      borderRadius: Math.min(design.radiusMedium, 2),
      backgroundColor: PAPER,
      boxShadow: '0 0 0 0.5px rgba(0, 0, 0, 0.1), 0 1px 5px rgba(0, 0, 0, 0.1)',
    },
    fill: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    line: {
      borderRadius: 1,
      backgroundColor: PAPER_LINE,
    },
    // A real marker colors the paper and leaves the ink black.
    hit: {
      position: 'absolute',
      borderRadius: 2,
      backgroundColor: MARKER,
      mixBlendMode: 'multiply',
    },
    shownHit: {
      backgroundColor: SHOWN_MARKER,
      boxShadow: `0 0 0 1.5px ${SHOWN_EDGE}`,
    },
  })

  return styles
}

prepareStyles(createStyles)
