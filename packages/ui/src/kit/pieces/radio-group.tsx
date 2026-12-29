import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'

import { LabelledPart } from '../labelled-part'

const deliveries = ['Bring it to my door', 'I pick it up']

export function RadioGroupPiece() {
  return (
    <LabelledPart label="Delivery">
      <RadioGroup defaultValue="Bring it to my door" label="Delivery">
        {deliveries.map(function showDelivery(delivery) {
          return (
            <RadioGroupItem key={delivery} value={delivery}>
              {delivery}
            </RadioGroupItem>
          )
        })}
      </RadioGroup>
    </LabelledPart>
  )
}
