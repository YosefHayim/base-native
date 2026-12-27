import { LegalScreen } from 'base-native/legal-screen'

import copy from '@/copy/legal-screen.json'

import { ScreenSample } from './screen-sample'

export function LegalScreenSample() {
  return (
    <ScreenSample>
      <LegalScreen {...copy.terms} defaultVersion="short" />
    </ScreenSample>
  )
}
