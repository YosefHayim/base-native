import { Illustration } from 'base-native/illustrations'

import copy from '@/copy/illustrations.json'

import { createPlayground } from '../playground-section/playground'

// The table calls the prop "state", but the control calls it "status".
const rowsOfRealProps = copy.api.filter(function isRealProp(row) {
  return row.name != 'state'
})

export const illustrationsPlayground = createPlayground({
  control: Illustration,
  apiRows: rowsOfRealProps,
  importsByPath: { 'base-native/illustrations': { Illustration } },
  start: <Illustration subject="documents" label={copy.showcaseEmpty} />,
})
