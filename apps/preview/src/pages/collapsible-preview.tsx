import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'base-native/collapsible'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import copy from '@/copy/collapsible.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const triggerBorderWidth = 1

export function CollapsiblePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <Collapsible entrance="none" style={looks.panel}>
            <CollapsibleTrigger style={looks.trigger}>
              <Text style={looks.triggerLabel}>{copy.trigger}</Text>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <Text style={looks.line}>{copy.line}</Text>
            </CollapsibleContent>
          </Collapsible>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  panel: {
    width: '100%',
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
