import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'base-native/collapsible'
import { design } from 'base-native/design'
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
    maxWidth: design.dialogMaxWidth,
  },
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
