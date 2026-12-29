import { MoneyField } from 'touchmade/money-field'

import copy from '@/copy/money-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function MoneyFieldExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.currencyNote} title={copy.currencyTitle}>
        <ExampleCase api={copy.euroApi} name={copy.euroName} span="half">
          <MoneyField
            currency="EUR"
            defaultValue={124950}
            label={copy.euroLabel}
            locale="de-DE"
          />
        </ExampleCase>
        <ExampleCase api={copy.yenApi} name={copy.yenName} span="half">
          <MoneyField
            currency="JPY"
            defaultValue={48000}
            label={copy.yenLabel}
            locale="ja-JP"
          />
        </ExampleCase>
        <ExampleCase api={copy.rupeeApi} name={copy.rupeeName} span="half">
          <MoneyField
            currency="INR"
            defaultValue={184500000}
            label={copy.rupeeLabel}
            locale="en-IN"
          />
        </ExampleCase>
        <ExampleCase api={copy.refundApi} name={copy.refundName} span="half">
          <MoneyField
            allowNegative
            currency="USD"
            defaultValue={-3500}
            label={copy.refundLabel}
            locale={copy.locale}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <MoneyField
            currency="USD"
            defaultValue={150000}
            error={copy.errorText}
            label={copy.errorLabel}
            locale={copy.locale}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <MoneyField
            currency="USD"
            defaultValue={240000}
            description={copy.disabledNote}
            disabled
            label={copy.disabledLabel}
            locale={copy.locale}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
