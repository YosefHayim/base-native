import { design } from 'base-native/design'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'base-native/popover'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/popover.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PopoverPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.cardNote} title={copy.cardTitle}>
        <SampleCase api={copy.cardApi} name={copy.cardName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
