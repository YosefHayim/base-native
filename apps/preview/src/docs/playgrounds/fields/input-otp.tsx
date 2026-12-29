import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from 'touchmade/input-otp'

import copy from '@/copy/input-otp.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const inputOtpPlayground = createPlayground({
  control: InputOTP,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/input-otp': {
      InputOTP,
      InputOTPGroup,
      InputOTPSeparator,
      InputOTPSlot,
    },
  },
  start: (
    <InputOTP maxLength={6} value="" onChangeText={changesSetting('value')}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  ),
  // The six boxes are written out, so another length would not match them.
  leavesOut: ['maxLength'],
})
