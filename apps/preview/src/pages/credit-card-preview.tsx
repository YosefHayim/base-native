import { CreditCard } from 'base-native/credit-card'
import copy from '@/copy/credit-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CreditCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.faceNote} title={copy.faceTitle}>
        <SampleCase api={copy.faceApi} name={copy.faceName} span="half">
          <CreditCard
            company={copy.company}
            entrance="none"
            expiry={copy.expiry}
            holder={copy.holder}
            lastDigits={copy.lastDigits}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
