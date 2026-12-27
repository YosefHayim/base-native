import { MoneyField } from 'base-native/money-field'

import copy from '@/copy/money-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MoneyFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.currencyNote} title={copy.currencyTitle}>
        <SampleCase api={copy.euroApi} name={copy.euroName} span="half">
          <MoneyField
            currency="EUR"
            defaultValue={124950}
            label={copy.euroLabel}
            locale="de-DE"
          />
        </SampleCase>
        <SampleCase api={copy.yenApi} name={copy.yenName} span="half">
          <MoneyField
            currency="JPY"
            defaultValue={48000}
            label={copy.yenLabel}
            locale="ja-JP"
          />
        </SampleCase>
        <SampleCase api={copy.rupeeApi} name={copy.rupeeName} span="half">
          <MoneyField
            currency="INR"
            defaultValue={184500000}
            label={copy.rupeeLabel}
            locale="en-IN"
          />
        </SampleCase>
        <SampleCase api={copy.refundApi} name={copy.refundName} span="half">
          <MoneyField
            allowNegative
            currency="USD"
            defaultValue={-3500}
            label={copy.refundLabel}
            locale={copy.locale}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <MoneyField
            currency="USD"
            defaultValue={150000}
            error={copy.errorText}
            label={copy.errorLabel}
            locale={copy.locale}
          />
        </SampleCase>
        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <MoneyField
            currency="USD"
            defaultValue={240000}
            description={copy.disabledNote}
            disabled
            label={copy.disabledLabel}
            locale={copy.locale}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
