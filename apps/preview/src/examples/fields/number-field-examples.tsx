import { NumberField } from 'touchmade/number-field'

import copy from '@/copy/number-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function NumberFieldExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <ExampleCase api={copy.stepApi} name={copy.stepName} span="half">
          <NumberField
            defaultValue={45}
            label={copy.stepLabel}
            locale={copy.locale}
            max={120}
            min={10}
            step={5}
            unit={copy.stepUnit}
          />
        </ExampleCase>
        <ExampleCase api={copy.decimalApi} name={copy.decimalName} span="half">
          <NumberField
            defaultValue={42.5}
            label={copy.decimalLabel}
            locale={copy.locale}
            max={60}
            step={0.25}
            unit={copy.decimalUnit}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.countryNote} title={copy.countryTitle}>
        <ExampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <NumberField
            decimals={1}
            defaultValue={1284.5}
            label={copy.germanLabel}
            locale="de-DE"
            unit={copy.germanUnit}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.negativeApi}
          name={copy.negativeName}
          span="half"
        >
          <NumberField
            defaultValue={-6}
            label={copy.negativeLabel}
            locale={copy.locale}
            max={60}
            min={-40}
            unit={copy.negativeUnit}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.errorApi} name={copy.errorName} span="half">
          <NumberField
            defaultValue={6}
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
          <NumberField
            defaultValue={12}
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
