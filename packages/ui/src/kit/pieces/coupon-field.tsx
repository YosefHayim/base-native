import { type CouponAnswer, CouponField } from 'touchmade/coupon-field'

export function CouponFieldPiece() {
  return <CouponField currency="USD" defaultOpen onCheck={checkCode} />
}

// A sample that knows one code. Ask your own server here.
function checkCode(code: string): CouponAnswer {
  if (code.toLowerCase() == 'hello') {
    return { status: 'applied', savings: 500 }
  }

  return { status: 'wrong', message: 'This sample only knows HELLO.' }
}
