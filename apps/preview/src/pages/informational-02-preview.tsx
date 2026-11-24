import {
  type InformationalHeader,
  InformationalScreen,
  type InformationalWords,
} from 'base-native/informational-02'

import copy from '@/copy/informational-02.json'

export const informationalHeader = copy.header satisfies InformationalHeader

export const informationalWords = copy.words satisfies InformationalWords

export function InformationalPreview() {
  return (
    <InformationalScreen
      header={informationalHeader}
      page="tradeHistory"
      words={informationalWords}
    />
  )
}
