import { theme } from 'base-native/theme'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'base-native/tooltip'
import { StyleSheet, Text } from 'react-native'
import copy from '@/copy/tooltip.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const triggerBorderWidth = 1

export function TooltipPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.tipNote} title={copy.tipTitle}>
        <SampleCase api={copy.tipApi} name={copy.tipName} span="half">
          <TooltipProvider>
            <Tooltip entrance="none">
              <TooltipTrigger style={looks.trigger}>
                <Text style={looks.triggerLabel}>{copy.trigger}</Text>
              </TooltipTrigger>

              <TooltipContent>{copy.tip}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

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
