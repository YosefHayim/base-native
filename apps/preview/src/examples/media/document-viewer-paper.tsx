import Svg, { Text as DrawnText, Path } from 'react-native-svg'
import type { DrawnPage } from 'touchmade/document-viewer'

import copy from '@/copy/document-viewer.json'
import {
  leasePages,
  PAPER_HEIGHT,
  PAPER_MARGIN,
  PAPER_WIDTH,
  type PrintedLine,
} from '@/examples/media/document-viewer-typeset'

const BOOK_TYPE = 'Times New Roman, Times, serif'
const INK = '#23211f'
const FAINT_INK = '#8d8a85'
const PEN = '#23408e'
const SMALL_BAR = '#a3a19d'

// Stands in for a PDF package, which would draw the same page from a file.
export function drawLease(drawnPage: DrawnPage) {
  return <LeasePaper {...drawnPage} />
}

function LeasePaper({ pageNumber, width, height, small }: DrawnPage) {
  const page = leasePages[pageNumber - 1]

  if (page == null) {
    return null
  }

  const foot = `${copy.leaseFoot} · ${pageNumber} / ${leasePages.length}`

  return (
    <Svg
      height={height}
      viewBox={`0 0 ${PAPER_WIDTH} ${PAPER_HEIGHT}`}
      width={width}
    >
      {small && (
        <Path
          d={page.lines.map(drawBar).join('')}
          stroke={SMALL_BAR}
          strokeWidth="7"
        />
      )}

      {small == false && (
        <>
          {page.lines.map(function drawLine(line) {
            return (
              <PrintedWords
                key={`${line.start} ${line.baseline}`}
                line={line}
              />
            )
          })}

          <DrawnText
            fill={FAINT_INK}
            fontFamily={BOOK_TYPE}
            fontSize="10.5"
            textAnchor="middle"
            x={PAPER_WIDTH / 2}
            y={PAPER_HEIGHT - 44}
          >
            {foot}
          </DrawnText>
        </>
      )}

      {page.signatureTop != null && <Signatures top={page.signatureTop + 64} />}
    </Svg>
  )
}

function drawBar(line: PrintedLine): string {
  return `M${line.start} ${line.baseline - 4}h${line.width}`
}

interface PrintedWordsProps {
  line: PrintedLine
}

function PrintedWords({ line }: PrintedWordsProps) {
  let weight: 'normal' | 'bold' = 'normal'

  if (line.bold) {
    weight = 'bold'
  }

  return (
    <DrawnText
      fill={INK}
      fontFamily={BOOK_TYPE}
      fontSize={line.size}
      fontWeight={weight}
      textLength={line.width}
      x={line.start}
      y={line.baseline}
    >
      {line.words}
    </DrawnText>
  )
}

interface SignaturesProps {
  top: number
}

function Signatures({ top }: SignaturesProps) {
  const secondStart = PAPER_WIDTH / 2 + 14

  return (
    <>
      <Path
        d={`M${PAPER_MARGIN} ${top}H${secondStart - 28}M${secondStart} ${top}H${PAPER_WIDTH - PAPER_MARGIN}`}
        stroke={FAINT_INK}
        strokeWidth="0.8"
      />
      <Path
        d={`M${PAPER_MARGIN + 14} ${top - 8}c14 -34 30 -44 30 -30c0 16 -26 34 -18 30c14 -6 20 -22 28 -20c6 2 -8 18 0 16c10 -2 12 -18 20 -16c6 2 -6 16 2 14c12 -4 14 -26 26 -34c8 -4 -8 30 0 32c14 2 34 -18 62 -20`}
        fill="none"
        stroke={PEN}
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <Path
        d={`M${secondStart + 18} ${top - 40}c-4 14 -8 30 -14 36c12 2 26 -4 30 -10c4 -8 6 -10 6 -4c0 8 6 8 10 2c4 -8 8 -8 8 -2c0 8 8 8 14 0c6 -8 10 -6 8 2c4 8 16 -2 26 -8c12 -6 22 -4 40 -10`}
        fill="none"
        stroke={PEN}
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <SignedName start={PAPER_MARGIN} top={top + 16} words={copy.landlord} />
      <SignedName start={secondStart} top={top + 16} words={copy.tenant} />
    </>
  )
}

interface SignedNameProps {
  start: number
  top: number
  words: string
}

function SignedName({ start, top, words }: SignedNameProps) {
  return (
    <DrawnText
      fill={FAINT_INK}
      fontFamily={BOOK_TYPE}
      fontSize="11"
      x={start}
      y={top}
    >
      {words}
    </DrawnText>
  )
}
