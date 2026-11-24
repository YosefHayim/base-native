import { InformationalScreen } from 'base-native/informational-01'

import copy from '@/copy/informational-01.json'

export function InformationalPreview() {
  return <InformationalScreen copy={copy} page="tradeHistory" />
}
