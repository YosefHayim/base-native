import { theme } from 'base-native/theme'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'base-native/tooltip'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/tooltip.json'

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

export function TooltipPreview() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger style={looks.trigger}>
          <Text style={looks.triggerLabel}>{copy.trigger}</Text>
        </TooltipTrigger>

        <TooltipContent>{copy.tip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
