import { Tooltip, TooltipContent, TooltipTrigger } from 'touchmade/tooltip'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const tooltipPlayground = createPlayground({
  control: Tooltip,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/tooltip': { Tooltip, TooltipContent, TooltipTrigger },
  },
  start: (
    <Tooltip>
      <TooltipTrigger>{copy.showcase.figures[0]?.term}</TooltipTrigger>
      <TooltipContent>{copy.showcase.figures[0]?.meaning}</TooltipContent>
    </Tooltip>
  ),
  leavesOut: ['open', 'defaultOpen'],
  alsoTries: ['TooltipContent side'],
})
