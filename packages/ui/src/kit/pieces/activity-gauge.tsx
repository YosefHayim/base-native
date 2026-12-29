import { ActivityGauge } from 'touchmade/activity-gauge'

const activities = [
  { label: 'Walk', amount: 42, maximum: 60 },
  { label: 'Ride', amount: 20, maximum: 30 },
  { label: 'Swim', amount: 12, maximum: 40 },
]

export function ActivityGaugePiece() {
  return (
    <ActivityGauge
      description="minutes today"
      rings={activities}
      size="sm"
      title="74"
    />
  )
}
