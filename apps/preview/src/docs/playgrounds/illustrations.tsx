import { Illustration } from 'base-native/illustration'

import copy from '@/copy/illustrations.json'

import { createPlayground } from '../playground-section/playground'

export const illustrationsPlayground = createPlayground({
  control: Illustration,
  apiRows: copy.api,
  importsByPath: { 'base-native/illustration': { Illustration } },
  start: (
    <Illustration
      animated
      label={copy.boxName}
      size="lg"
      status="empty"
      subject="box"
    />
  ),
})
