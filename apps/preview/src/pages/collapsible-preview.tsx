import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'base-native/collapsible'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/collapsible.json'

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  panel: {
    maxWidth: theme.dialogMaxWidth,
  },
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  line: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})

export function CollapsiblePreview() {
  return (
    <Collapsible style={looks.panel}>
      <CollapsibleTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <Text style={looks.line}>{copy.line}</Text>
      </CollapsibleContent>
    </Collapsible>
  )
}
