import { NumberField } from 'base-native/number-field'

import copy from '@/copy/number-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function NumberFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <SampleCase api={copy.stepApi} name={copy.stepName} span="half">
          <NumberField
            defaultValue={45}
            label={copy.stepLabel}
            locale={copy.locale}
            max={120}
            min={10}
            step={5}
            unit={copy.stepUnit}
          />
        </SampleCase>
        <SampleCase api={copy.decimalApi} name={copy.decimalName} span="half">
          <NumberField
            defaultValue={42.5}
            label={copy.decimalLabel}
            locale={copy.locale}
            max={60}
            step={0.25}
            unit={copy.decimalUnit}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.countryNote} title={copy.countryTitle}>
        <SampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <NumberField
            decimals={1}
            defaultValue={1284.5}
            label={copy.germanLabel}
            locale="de-DE"
            unit={copy.germanUnit}
          />
        </SampleCase>
        <SampleCase api={copy.negativeApi} name={copy.negativeName} span="half">
          <NumberField
            defaultValue={-6}
            label={copy.negativeLabel}
            locale={copy.locale}
            max={60}
            min={-40}
            unit={copy.negativeUnit}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <NumberField
            defaultValue={6}
            error={copy.errorText}
            label={copy.errorLabel}
            locale={copy.locale}
          />
        </SampleCase>
        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <NumberField
            defaultValue={12}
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
