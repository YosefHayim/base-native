import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'touchmade/popover'

import copy from '@/copy/popover.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PopoverExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.cardNote} title={copy.cardTitle}>
        <ExampleCase api={copy.cardApi} name={copy.cardName} span="half">
          <Popover entrance="none">
            <PopoverAnchor>
              <PopoverTrigger style={looks.trigger}>
                <Text style={looks.triggerLabel}>{copy.trigger}</Text>
              </PopoverTrigger>
            </PopoverAnchor>

            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>{copy.popoverTitle}</PopoverTitle>
                <PopoverDescription>
                  {copy.popoverDescription}
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: triggerBorderWidth,
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingSmall,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
