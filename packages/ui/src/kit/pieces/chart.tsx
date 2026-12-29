import { ChartLine } from 'touchmade/chart'

const visits = {
  name: 'Visits',
  readings: [
    { label: 'Mon', amount: 28 },
    { label: 'Tue', amount: 34 },
    { label: 'Wed', amount: 31 },
    { label: 'Thu', amount: 42 },
    { label: 'Fri', amount: 52 },
    { label: 'Sat', amount: 61 },
  ],
}

export function ChartPiece() {
  return <ChartLine series={[visits]} />
}
