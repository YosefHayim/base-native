import { type GlideChange, mixAmounts, mixNumbers } from '../hooks/use-glide'
import { sampleCurve } from './chart-curve'
import type { ChartType, SeriesAmounts } from './chart-scale'

type ChartPart = 'line' | 'area' | 'steps' | 'dots' | 'bars'

export interface PartMoment {
  // How far it is drawn, from 0 to 1: a line along the plot, bars upwards.
  reach: number
  // How well it can be seen, from 0 to 1.
  strength: number
}

// Everything the shape shows at one moment, so any two moments can be mixed.
export interface ChartMoment {
  amounts: SeriesAmounts
  parts: Readonly<Record<ChartPart, PartMoment>>
  // How much larger the dots are than the ones on a line.
  dotGrowth: number
  // 0 stands the bars beside each other, 1 puts them on top of each other.
  stacking: number
}

interface MomentRequest {
  amounts: SeriesAmounts
  type: ChartType
  // The small line of a metric has no dots on it.
  isSmall: boolean
}

// Enough for a small line, where one sample is about two pixels wide.
const SAMPLE_COUNT = 49

const PARTS_OF_TYPE: Readonly<Record<ChartType, readonly ChartPart[]>> = {
  line: ['line', 'dots'],
  area: ['line', 'area'],
  steps: ['steps'],
  dots: ['dots'],
  bars: ['bars'],
  stacked: ['bars'],
}

export function describeMoment({
  amounts,
  type,
  isSmall,
}: MomentRequest): ChartMoment {
  let shownParts = PARTS_OF_TYPE[type]

  if (isSmall && type == 'line') {
    shownParts = ['line']
  }

  function describePart(part: ChartPart): PartMoment {
    if (shownParts.includes(part)) {
      return { reach: 1, strength: 1 }
    }

    // Bars sink back as they fade, everything else only fades.
    if (part == 'bars') {
      return { reach: 0, strength: 0 }
    }

    return { reach: 1, strength: 0 }
  }

  return {
    amounts,
    parts: {
      line: describePart('line'),
      area: describePart('area'),
      steps: describePart('steps'),
      dots: describePart('dots'),
      bars: describePart('bars'),
    },
    dotGrowth: Number(type == 'dots'),
    stacking: Number(type == 'stacked'),
  }
}

export function describeEmptyMoment(moment: ChartMoment): ChartMoment {
  const nothing = { reach: 0, strength: 0 }

  return {
    ...moment,
    parts: {
      line: nothing,
      area: nothing,
      steps: nothing,
      dots: nothing,
      bars: nothing,
    },
  }
}

export function mixMoments({
  from,
  to,
  share,
}: GlideChange<ChartMoment>): ChartMoment {
  function mixPart(part: ChartPart): PartMoment {
    return mixParts({ from: from.parts[part], to: to.parts[part], share })
  }

  const isLineShown = to.parts.line.strength == 1

  const amounts = to.amounts.map(function mixSeries(toAmounts, seriesIndex) {
    const fromAmounts = from.amounts[seriesIndex] ?? toAmounts

    // A line between two periods has many small pieces, and each of them would
    // become a bar when bars are chosen just then.
    if (fromAmounts.length != toAmounts.length && isLineShown == false) {
      return toAmounts
    }

    return mixLines({ from: fromAmounts, to: toAmounts, share })
  })

  return {
    amounts,
    parts: {
      line: mixPart('line'),
      area: mixPart('area'),
      steps: mixPart('steps'),
      dots: mixPart('dots'),
      bars: mixPart('bars'),
    },
    dotGrowth: mixPlace(
      { from: from.parts.dots, to: to.parts.dots, share },
      { from: from.dotGrowth, to: to.dotGrowth, share },
    ),
    stacking: mixPlace(
      { from: from.parts.bars, to: to.parts.bars, share },
      { from: from.stacking, to: to.stacking, share },
    ),
  }
}

// What nobody sees yet starts in its new place, what leaves stays in its old.
function mixPlace(
  part: GlideChange<PartMoment>,
  place: GlideChange<number>,
): number {
  if (part.from.strength == 0) {
    return place.to
  }

  if (part.to.strength == 0) {
    return place.from
  }

  return mixNumbers(place)
}

function mixParts({ from, to, share }: GlideChange<PartMoment>): PartMoment {
  const isArriving = from.strength == 0 && to.strength == 1

  // It draws itself in, so it needs no fading on top.
  if (isArriving) {
    return { reach: share, strength: 1 }
  }

  return {
    reach: mixNumbers({ from: from.reach, to: to.reach, share }),
    strength: mixNumbers({ from: from.strength, to: to.strength, share }),
  }
}

export function mixLines({
  from,
  to,
  share,
}: GlideChange<readonly number[]>): number[] {
  if (from.length == to.length) {
    return mixAmounts({ from, to, share })
  }

  return mixAmounts({
    from: sampleCurve(from, SAMPLE_COUNT),
    to: sampleCurve(to, SAMPLE_COUNT),
    share,
  })
}
