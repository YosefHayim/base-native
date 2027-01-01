import { type CouponAnswer, CouponField } from 'touchmade/coupon-field'

import copy from '@/copy/coupon-field.json'

import { waitLikeANetwork } from '@/docs/example-apps/example-app'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'

const stageWidth = { width: 300 }

async function answerWorks(): Promise<CouponAnswer> {
  await waitLikeANetwork()

  return { status: 'applied', savings: 1980, description: copy.workingNote }
}

async function answerWrong(): Promise<CouponAnswer> {
  await waitLikeANetwork()

  return { status: 'wrong' }
}

async function answerEnded(): Promise<CouponAnswer> {
  await waitLikeANetwork()

  return { status: 'expired', message: copy.endedNote }
}

async function answerTooSmall(): Promise<CouponAnswer> {
  await waitLikeANetwork()

  return { status: 'refused', message: copy.largeNote }
}

// The code under the stage shows what each of them answers.
runsLine(answerWorks, {
  handlerName: 'checkCode',
  line: "return { status: 'applied', savings: 1980 } as const",
  uses: CouponField,
})

runsLine(answerWrong, {
  handlerName: 'checkCode',
  line: "return { status: 'wrong' } as const",
  uses: CouponField,
})

runsLine(answerEnded, {
  handlerName: 'checkCode',
  line: `return { status: 'expired', message: '${copy.endedNote}' } as const`,
  uses: CouponField,
})

runsLine(answerTooSmall, {
  handlerName: 'checkCode',
  line: `return { status: 'refused', message: '${copy.largeNote}' } as const`,
  uses: CouponField,
})

export const couponFieldPlayground = createPlayground({
  control: CouponField,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/coupon-field': { CouponField },
  },
  start: (
    <CouponField
      currency="USD"
      defaultOpen
      locale={copy.locale}
      style={stageWidth}
      onCheck={answerWorks}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  kinds: {
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
    onCheck: {
      type: 'examples',
      examples: {
        [copy.checkWorks]: answerWorks,
        [copy.checkWrong]: answerWrong,
        [copy.checkEnded]: answerEnded,
        [copy.checkSmall]: answerTooSmall,
      },
    },
  },
})
