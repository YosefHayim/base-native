import type {
  DocumentHit,
  DocumentPage,
  DrawnPage,
} from 'base-native/document-viewer'
import Svg, { Text as DrawnText, Path } from 'react-native-svg'

import copy from '@/copy/document-viewer.json'

interface HarbourHour {
  hour: string
  tide: string
  wind: string
  sky: string
}

const PAGE_WIDTH = 420
const PAGE_HEIGHT = 595
const DAYS_IN_YEAR = 365
const FIRST_DAY = Date.UTC(2027, 0, 1)
const DAY_MILLISECONDS = 86_400_000
const FIRST_ROW = 142
const ROW_HEIGHT = 34
const HOURS = [
  '00:00',
  '02:00',
  '04:00',
  '06:00',
  '08:00',
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
  '22:00',
]
const COLUMNS = { hour: 44, tide: 130, wind: 222, sky: 306 }

const TYPE = 'Helvetica Neue, Helvetica, Arial, sans-serif'
const INK = '#1f2a33'
const FAINT_INK = '#7d8890'
const RULE = '#cfd6da'

const writtenDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

// One page for each day of a year, so there are 365 of them.
export const logbookPages: readonly DocumentPage[] = Array.from(
  { length: DAYS_IN_YEAR },
  function createPage(_empty, position) {
    return { id: `day-${position + 1}`, width: PAGE_WIDTH, height: PAGE_HEIGHT }
  },
)

export function drawLogbook(drawnPage: DrawnPage) {
  return <LogbookPaper {...drawnPage} />
}

function LogbookPaper({ pageNumber, width, height, small }: DrawnPage) {
  const rows = readHours(pageNumber)
  const day = new Date(FIRST_DAY + (pageNumber - 1) * DAY_MILLISECONDS)

  return (
    <Svg
      height={height}
      viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`}
      width={width}
    >
      <Path d={drawRules(rows.length)} stroke={RULE} strokeWidth="0.8" />

      {small && (
        <Path
          d={`M${COLUMNS.hour} 60h180${rows.map(drawRowBars).join('')}`}
          stroke={FAINT_INK}
          strokeWidth="7"
        />
      )}

      {small == false && (
        <>
          <Words
            size={20}
            start={COLUMNS.hour}
            top={68}
            weight="bold"
            words={writtenDay.format(day)}
          />
          <Words
            faint={true}
            start={COLUMNS.hour}
            top={114}
            words={copy.hour}
          />
          <Words
            faint={true}
            start={COLUMNS.tide}
            top={114}
            words={copy.tide}
          />
          <Words
            faint={true}
            start={COLUMNS.wind}
            top={114}
            words={copy.wind}
          />
          <Words faint={true} start={COLUMNS.sky} top={114} words={copy.sky} />

          {rows.map(function writeRow(row, position) {
            const top = FIRST_ROW + position * ROW_HEIGHT

            return <LogbookRow key={row.hour} row={row} top={top} />
          })}
        </>
      )}
    </Svg>
  )
}

interface LogbookRowProps {
  row: HarbourHour
  top: number
}

function LogbookRow({ row, top }: LogbookRowProps) {
  return (
    <>
      <Words start={COLUMNS.hour} top={top} words={row.hour} />
      <Words start={COLUMNS.tide} top={top} words={row.tide} />
      <Words start={COLUMNS.wind} top={top} words={row.wind} />
      <Words start={COLUMNS.sky} top={top} words={row.sky} />
    </>
  )
}

interface WordsProps {
  words: string
  start: number
  top: number
  size?: number
  weight?: 'normal' | 'bold'
  faint?: boolean
}

function Words({
  words,
  start,
  top,
  size = 13,
  weight = 'normal',
  faint = false,
}: WordsProps) {
  let color = INK

  if (faint) {
    color = FAINT_INK
  }

  return (
    <DrawnText
      fill={color}
      fontFamily={TYPE}
      fontSize={size}
      fontWeight={weight}
      x={start}
      y={top}
    >
      {words}
    </DrawnText>
  )
}

function drawRules(rowCount: number): string {
  const rules = Array.from(
    { length: rowCount + 1 },
    function drawRule(_empty, position) {
      const down = FIRST_ROW - 21 + position * ROW_HEIGHT

      return `M${COLUMNS.hour} ${down}H${PAGE_WIDTH - COLUMNS.hour}`
    },
  )

  return rules.join('')
}

function drawRowBars(_row: HarbourHour, position: number): string {
  const down = FIRST_ROW - 4 + position * ROW_HEIGHT

  return `M${COLUMNS.hour} ${down}h32M${COLUMNS.tide} ${down}h36M${COLUMNS.wind} ${down}h40M${COLUMNS.sky} ${down}h44`
}

// The sea comes and goes twice a day, fifty minutes later each time.
function readHours(dayNumber: number): readonly HarbourHour[] {
  return HOURS.map(function readHour(hour, position) {
    const hoursSinceStart = dayNumber * 24 + position * 2
    const tide = 2.1 + Math.sin((hoursSinceStart / 12.42) * Math.PI * 2) * 1.6
    const wind = 6 + Math.round(Math.sin(hoursSinceStart / 17) * 5)

    return {
      hour,
      tide: `${tide.toFixed(1)} m`,
      wind: `${wind} kn`,
      sky: readSky(dayNumber, position),
    }
  })
}

function readSky(dayNumber: number, position: number): string {
  if (dayNumber % 23 == 4 && position < 5) {
    return copy.fog
  }

  if ((dayNumber + position) % 9 < 3) {
    return copy.rain
  }

  if ((dayNumber + position) % 5 < 2) {
    return copy.cloudy
  }

  return copy.clear
}

// In a real app the server knows this, and nobody reads 365 pages for it.
export function findInLogbook(search: string): readonly DocumentHit[] {
  const searchedWords = search.trim().toLowerCase()
  const hits: DocumentHit[] = []

  if (searchedWords.length < 2) {
    return hits
  }

  for (const [position, page] of logbookPages.entries()) {
    const rows = readHours(position + 1)
    const row = rows.findIndex(function hasWords({ sky }) {
      return sky.toLowerCase().startsWith(searchedWords)
    })

    if (row >= 0) {
      hits.push({
        id: page.id,
        pageNumber: position + 1,
        place: {
          across: (COLUMNS.sky - 3) / PAGE_WIDTH,
          down: (FIRST_ROW + row * ROW_HEIGHT - 13) / PAGE_HEIGHT,
          width: (searchedWords.length * 7.2 + 4) / PAGE_WIDTH,
          height: 18 / PAGE_HEIGHT,
        },
      })
    }
  }

  return hits
}
