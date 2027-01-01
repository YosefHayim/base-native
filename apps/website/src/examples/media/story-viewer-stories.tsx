import copy from '@/copy/story-viewer.json'
import { facesByName } from '@/docs/example-apps/example-people'

import {
  DippedScene,
  GlazesScene,
  KilnScene,
  ShelfScene,
  TableScene,
  WheelScene,
} from './story-viewer-scenes'

const { ines, paulo, marta } = copy.studio

// The three people of an invented pottery studio, with two slides each.
export const studioStories = [
  {
    id: 'ines',
    name: ines.name,
    person: facesByName[ines.name],
    note: ines.note,
    slides: [
      { id: 'wheel', content: <WheelScene />, ...ines.wheel },
      { id: 'shelf', content: <ShelfScene />, ...ines.shelf },
    ],
  },
  {
    id: 'paulo',
    name: paulo.name,
    note: paulo.note,
    slides: [
      { id: 'glazes', content: <GlazesScene />, ...paulo.glazes },
      { id: 'dipped', content: <DippedScene />, ...paulo.dipped },
    ],
  },
  {
    id: 'marta',
    name: marta.name,
    note: marta.note,
    slides: [
      { id: 'kiln', content: <KilnScene />, ...marta.kiln },
      { id: 'table', content: <TableScene />, ...marta.table },
    ],
  },
]
