import { PieChart } from 'touchmade/pie-chart'

const spending = [
  { name: 'Rent', amount: 1200 },
  { name: 'Food', amount: 480 },
  { name: 'Travel', amount: 220 },
  { name: 'Fun', amount: 160 },
]

export function PieChartPiece() {
  return <PieChart slices={spending} />
}
