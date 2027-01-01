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

export function TooltipExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.tipNote} title={copy.tipTitle}>
        <ExampleCase api={copy.tipApi} name={copy.tipName} span="half">
          <TooltipProvider>
            <Tooltip entrance="none">
              <TooltipTrigger style={styles.trigger}>
                <Text style={styles.triggerLabel}>{copy.trigger}</Text>
              </TooltipTrigger>

              <TooltipContent>{copy.tip}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  trigger: {
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: 1,
    paddingHorizontal: design.buttonPaddingSmall,
    paddingVertical: design.captionGap,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
