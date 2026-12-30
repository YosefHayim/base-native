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
      <CollapsibleTrigger style={styles.trigger}>
        <Text style={styles.triggerLabel}>{copy.trigger}</Text>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <Text style={styles.line}>{copy.line}</Text>
      </CollapsibleContent>
    </Collapsible>
  )
}

const styles = StyleSheet.create({
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: 1,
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
