import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'base-native/input-group'

import copy from '@/copy/input-group.json'

import { createPlayground } from '../playground-section/playground'

const fieldSize = { width: 320, maxWidth: '100%' } as const

export const inputGroupPlayground = createPlayground({
  control: InputGroup,
  apiRows: copy.api,
  importsByPath: {
    'base-native/input-group': {
      InputGroup,
      InputGroupAddon,
      InputGroupInput,
      InputGroupText,
    },
  },
  start: (
    <InputGroup style={fieldSize}>
      <InputGroupAddon>
        <InputGroupText>{copy.showcasePrefix}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput placeholder={copy.showcasePlaceholder} />
    </InputGroup>
  ),
  alsoTries: ['InputGroupAddon align', 'InputGroupInput placeholder'],
})
