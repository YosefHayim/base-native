import { MoneyField } from 'touchmade/money-field'

const FIFTY_DOLLARS = 5000

export function MoneyFieldPiece() {
  return (
    <MoneyField currency="USD" defaultValue={FIFTY_DOLLARS} label="Amount" />
  )
}
