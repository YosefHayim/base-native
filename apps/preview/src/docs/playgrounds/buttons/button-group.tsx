import { Button } from 'touchmade/button'
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'touchmade/button-group'

import copy from '@/copy/button-group.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const buttonGroupPlayground = createPlayground({
  control: ButtonGroup,
  apiRows: copy.api,
  otherKitParts: [ButtonGroupSeparator, ButtonGroupText],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/button-group': { ButtonGroup },
  },
  start: (
    <ButtonGroup>
      <Button label={copy.leading} variant="outline" />
      <Button label={copy.trailing} variant="outline" />
      <Button label={copy.playgroundSnooze} variant="outline" />
    </ButtonGroup>
  ),
})
