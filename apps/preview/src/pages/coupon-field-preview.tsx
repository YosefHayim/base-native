import { CouponField } from 'base-native/coupon-field'

import copy from '@/copy/coupon-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { checkPotteryCode } from './coupon-field-shop'

const clayCoupon = {
  code: copy.workingCode,
  savings: 1980,
  description: copy.workingNote,
}

const germanCoupon = {
  code: copy.euroCode,
  savings: 1000,
  description: copy.euroNote,
}

const germanLabels = {
  removeCode: function writeGermanRemoval(code: string) {
    return `${copy.euroRemove} ${code}`
  },
  savings: function writeGermanSavings(amount: string) {
    return `${copy.euroSavings} ${amount}`
  },
}

export function CouponFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <SampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <CouponField
            currency="USD"
            locale={copy.locale}
            onCheck={checkPotteryCode}
          />
        </SampleCase>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <CouponField
            currency="USD"
            defaultOpen
            locale={copy.locale}
            onCheck={checkPotteryCode}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.appliedApi} name={copy.appliedName} span="half">
          <CouponField
            currency="USD"
            defaultValue={clayCoupon}
            locale={copy.locale}
            onCheck={checkPotteryCode}
          />
        </SampleCase>
        <SampleCase api={copy.euroApi} name={copy.euroName} span="half">
          <CouponField
            currency="EUR"
            defaultValue={germanCoupon}
            labels={germanLabels}
            locale="de-DE"
            onCheck={checkPotteryCode}
          />
        </SampleCase>
        <SampleCase api={copy.lateApi} name={copy.lateName} span="half">
          <CouponField
            currency="USD"
            defaultValue={clayCoupon}
            error={copy.smallCartNote}
            locale={copy.locale}
            onCheck={checkPotteryCode}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
