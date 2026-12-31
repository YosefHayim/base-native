import words from './booking-app/words.json'
import { pickPlace } from './pick-place'

// The client whose app the visitor looks at.
export interface Business {
  name: string
  colorId: string
  color: string
}

export const LONGEST_NAME = 26

export function makeBusiness(typedName: string, colorId: string): Business {
  const chosenColor = words.colors.find(function hasId({ id }) {
    return id == colorId
  })

  // What a browser remembers can name a color that is gone.
  const color = chosenColor ?? pickPlace(words.colors, 0)

  let name = typedName

  if (name.trim() == '') {
    name = words.exampleName
  }

  return { name, colorId: color.id, color: color.hex }
}
