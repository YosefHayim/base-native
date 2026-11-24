import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from 'base-native/popover'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/popover.json'

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

export function PopoverPreview() {
  return (
    <Popover>
      <PopoverAnchor>
        <PopoverTrigger style={looks.trigger}>
          <Text style={looks.triggerLabel}>{copy.trigger}</Text>
        </PopoverTrigger>
      </PopoverAnchor>

      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>{copy.popoverTitle}</PopoverTitle>
          <PopoverDescription>{copy.popoverDescription}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}
