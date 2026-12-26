import { CardWallet } from 'base-native/card-wallet'

import copy from '@/copy/card-wallet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CardWalletPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <CardWallet />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
