import { CreditCard } from 'touchmade/credit-card'
import copy from '@/copy/credit-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function CreditCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.faceNote} title={copy.faceTitle}>
        <ExampleCase api={copy.faceApi} name={copy.faceName} span="half">
          <CreditCard
            company={copy.company}
            entrance="none"
            expiry={copy.expiry}
            holder={copy.holder}
            lastDigits={copy.lastDigits}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
