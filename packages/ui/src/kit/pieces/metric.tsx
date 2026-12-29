import { Metric } from 'touchmade/metric'

export function MetricPiece() {
  return (
    <Metric
      change={{ amount: '12%', comparison: 'last week', trend: 'positive' }}
      figure="$2,480"
      label="Sales this week"
      line={null}
      mark={null}
      menu={null}
    />
  )
}
