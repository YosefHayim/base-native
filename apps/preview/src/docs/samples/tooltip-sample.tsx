import { theme } from 'base-native/theme'
import { Tooltip, TooltipTrigger } from 'base-native/tooltip'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/tooltip.json'

export function TooltipSample() {
  return (
    <Tooltip entrance="none">
      <TooltipTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </TooltipTrigger>
    </Tooltip>
  )
}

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
