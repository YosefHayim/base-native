import { Image, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Icon } from 'touchmade/icon'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import type { Playground } from '@/docs/playground-section/playground'

// The website uses these itself, so they are there on every page.
const partsOnEveryPage: readonly unknown[] = [
  Image,
  Text,
  View,
  Button,
  Icon,
  ToggleGroup,
  ToggleGroupItem,
]

// What the example of a page is made of. The rest that stands on its stage was
// written for this website.
export function listKitParts(playground: Playground): ReadonlySet<unknown> {
  const { importsByPath, otherKitParts = [] } = playground
  const importedParts = Object.values(importsByPath).flatMap(
    function readParts(parts): unknown[] {
      return Object.values(parts)
    },
  )

  return new Set([...partsOnEveryPage, ...importedParts, ...otherKitParts])
}
