import { ActivityFeedItem } from 'touchmade/activity-feed'
import { ButtonGroupSeparator, ButtonGroupText } from 'touchmade/button-group'
import { CardAction } from 'touchmade/card'
import { ComboboxItem } from 'touchmade/combobox'
import { InputGroupAddon } from 'touchmade/input-group'
import {
  NativeSelectOptGroup,
  NativeSelectOption,
} from 'touchmade/native-select'
import { QuestionnaireItem } from 'touchmade/questionnaire'
import { ResizableHandle, ResizablePanel } from 'touchmade/resizable'
import { TabsContent } from 'touchmade/tabs'

import { cataloguePlaygrounds } from '../catalogue-playgrounds'
import type { Playground } from '../playground-section/playground'

// The parts around these look for exactly them, so they have to stay the same.
const kitParts = new Set<unknown>([
  ActivityFeedItem,
  ButtonGroupSeparator,
  ButtonGroupText,
  CardAction,
  ComboboxItem,
  InputGroupAddon,
  NativeSelectOptGroup,
  NativeSelectOption,
  QuestionnaireItem,
  ResizableHandle,
  ResizablePanel,
  TabsContent,
])

let hasPlaygroundParts = false

// Everything the playgrounds import from the kit. The rest that stands on a
// stage was written for this website.
export function listKitParts(): ReadonlySet<unknown> {
  if (hasPlaygroundParts == false) {
    hasPlaygroundParts = true

    for (const playground of Object.values(cataloguePlaygrounds)) {
      addPartsOf(playground)
    }
  }

  return kitParts
}

function addPartsOf(playground: Playground | null | undefined) {
  if (playground == null) {
    return
  }

  for (const parts of Object.values(playground.importsByPath)) {
    for (const part of Object.values(parts)) {
      kitParts.add(part)
    }
  }
}
