import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'touchmade/tooltip'
import copy from '@/copy/tooltip.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const triggerBorderWidth = 1

export function TooltipExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.tipNote} title={copy.tipTitle}>
        <ExampleCase api={copy.tipApi} name={copy.tipName} span="half">
          <TooltipProvider>
            <Tooltip entrance="none">
              <TooltipTrigger style={looks.trigger}>
                <Text style={looks.triggerLabel}>{copy.trigger}</Text>
              </TooltipTrigger>

              <TooltipContent>{copy.tip}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: design.buttonPaddingSmall,
    paddingVertical: design.captionGap,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
