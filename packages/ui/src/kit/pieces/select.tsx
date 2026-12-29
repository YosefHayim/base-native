import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'touchmade/select'

import { LabelledPart } from '../labelled-part'

const cities = ['Lisbon', 'Ghent', 'Haifa', 'Oslo']

export function SelectPiece() {
  return (
    <LabelledPart label="City">
      <Select defaultValue="Lisbon">
        <SelectTrigger label="City">
          <SelectValue placeholder="Choose a city" />
        </SelectTrigger>
        <SelectContent>
          {cities.map(function showCity(city) {
            return (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </LabelledPart>
  )
}
