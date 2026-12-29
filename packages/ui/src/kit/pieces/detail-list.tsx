import { DetailList } from 'touchmade/detail-list'

const orderDetails = [
  { label: 'Ordered', value: '4 January' },
  { label: 'Arrives', value: 'Thursday' },
  { label: 'Number', value: 'A-1042', copyable: true },
  { label: 'Total', value: '$86' },
]

export function DetailListPiece() {
  return <DetailList columns="one" details={orderDetails} />
}
