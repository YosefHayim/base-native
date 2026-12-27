// True and false show a mark, words are shown as they are.
export type PlanValue = boolean | string

export interface PlanFeature {
  name: string
  // One for every plan, in the same order.
  values: readonly PlanValue[]
}

export interface ComparisonColumns {
  featureWidth: number
  planWidth: number
  isSwiped: boolean
}

interface ColumnInView {
  planIndex: number
  planWidth: number
  scrolled: number
  roomWidth: number
}

const NARROWEST_FEATURE = 96
const WIDEST_FEATURE = 220
const FEATURE_SHARE = 0.34
const NARROWEST_PLAN = 64

export function measureColumns(
  width: number,
  planCount: number,
): ComparisonColumns {
  const wantedWidth = Math.round(width * FEATURE_SHARE)
  const featureWidth = Math.min(
    WIDEST_FEATURE,
    Math.max(NARROWEST_FEATURE, wantedWidth),
  )

  const room = width - featureWidth
  const evenWidth = room / Math.max(1, planCount)

  if (evenWidth >= NARROWEST_PLAN) {
    return { featureWidth, planWidth: evenWidth, isSwiped: false }
  }

  // Only whole plans fit in the room, so no words are cut at the edge.
  const plansInView = Math.max(1, Math.floor(room / NARROWEST_PLAN))

  return { featureWidth, planWidth: room / plansInView, isSwiped: true }
}

export function isDifferent(feature: PlanFeature): boolean {
  const [firstValue] = feature.values

  return feature.values.some(function differsFromFirst(planValue) {
    return planValue != firstValue
  })
}

// How far to scroll so the whole column can be seen. It moves no more than it
// has to.
export function scrollToColumn({
  planIndex,
  planWidth,
  scrolled,
  roomWidth,
}: ColumnInView): number {
  const start = planIndex * planWidth
  const end = start + planWidth

  if (start < scrolled) {
    return start
  }

  if (end > scrolled + roomWidth) {
    return end - roomWidth
  }

  return scrolled
}
