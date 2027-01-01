import { CreditCard } from 'touchmade/credit-card'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import copy from './words.json'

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
