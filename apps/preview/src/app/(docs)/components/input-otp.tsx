import { writeControlMetadata } from '@/docs/page-metadata'
import { InputOTPPage } from '@/pages/input-otp-page'

export function generateMetadata() {
  return writeControlMetadata('Input OTP')
}

export default function InputOTPRoute() {
  return <InputOTPPage />
}
