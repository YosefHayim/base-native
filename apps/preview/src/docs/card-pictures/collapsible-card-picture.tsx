import { StyleSheet, Text } from 'react-native'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'touchmade/collapsible'
import { design } from 'touchmade/design'

import copy from '@/copy/collapsible.json'

export function CollapsibleCardPicture() {
  return (
    <Collapsible entrance="none">
      <CollapsibleTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <Text style={looks.line}>{copy.line}</Text>
      </CollapsibleContent>
    </Collapsible>
  )
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: design.buttonPaddingSmall,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
