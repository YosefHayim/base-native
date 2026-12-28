import copy from '@/copy/input-otp.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { InputOTPPage } from '@/pages/input-otp-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Input OTP',
    '/components/input-otp',
    copy.description,
  )
}

export default function InputOTPRoute() {
  return <InputOTPPage />
}
