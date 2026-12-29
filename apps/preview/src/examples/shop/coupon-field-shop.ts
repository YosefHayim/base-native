import type { CouponAnswer } from 'touchmade/coupon-field'

import copy from '@/copy/coupon-field.json'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'

// What the server of the invented workshop answers. The order is $132.00.
export async function checkPotteryCode(code: string): Promise<CouponAnswer> {
  await waitLikeANetwork()

  return answerCode(code)
}

function answerCode(code: string): CouponAnswer {
  switch (code) {
    case copy.workingCode:
      return {
        status: 'applied',
        savings: 1980,
        description: copy.workingNote,
      }

    case copy.endedCode:
      return { status: 'expired', message: copy.endedNote }

    case copy.largeCode:
      return { status: 'refused', message: copy.largeNote }

    default:
      return { status: 'wrong' }
  }
}
