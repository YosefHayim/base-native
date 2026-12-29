import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from 'touchmade/form'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'touchmade/input-group'

import copy from '@/copy/form.json'

import { createPlayground } from '@/docs/playground-section/playground'

const formSize = { width: 320, maxWidth: '100%' } as const

export const formPlayground = createPlayground({
  control: FormField,
  apiRows: copy.api,
  otherKitParts: [InputGroupAddon, InputGroupText],
  importsByPath: {
    'touchmade/form': {
      Form,
      FormControl,
      FormDescription,
      FormField,
      FormItem,
      FormLabel,
    },
    'touchmade/input-group': { InputGroup, InputGroupInput },
  },
  start: (
    <Form style={formSize}>
      <FormField error={copy.fieldError} name={copy.fieldName}>
        <FormItem>
          <FormLabel>{copy.fieldLabel}</FormLabel>
          <FormControl>
            <InputGroup>
              <InputGroupInput placeholder={copy.placeholder} />
            </InputGroup>
          </FormControl>
          <FormDescription>{copy.fieldDescription}</FormDescription>
        </FormItem>
      </FormField>
    </Form>
  ),
  alsoTries: ['Form entrance'],
  kinds: { error: { type: 'words' } },
})
