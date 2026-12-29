import { PriceRange } from 'touchmade/price-range'

const productsPerStep = [2, 5, 9, 14, 18, 12, 8, 6, 3, 1]

export function PriceRangePiece() {
  return (
    <PriceRange
      counts={productsPerStep}
      defaultValue={[20, 70]}
      label="Price"
      max={100}
      min={0}
      step={10}
    />
  )
}
