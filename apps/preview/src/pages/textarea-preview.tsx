import { Textarea } from 'base-native/textarea'

import copy from '@/copy/textarea.json'

export function TextareaPreview() {
  return <Textarea placeholder={copy.placeholder} />
}
