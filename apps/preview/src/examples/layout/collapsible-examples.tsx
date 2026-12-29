import { StyleSheet, Text } from 'react-native'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'touchmade/collapsible'
import { design } from 'touchmade/design'
import copy from '@/copy/collapsible.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const triggerBorderWidth = 1

export function CollapsibleExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <Collapsible entrance="none" style={looks.panel}>
            <CollapsibleTrigger style={looks.trigger}>
              <Text style={looks.triggerLabel}>{copy.trigger}</Text>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <Text style={looks.line}>{copy.line}</Text>
            </CollapsibleContent>
          </Collapsible>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
