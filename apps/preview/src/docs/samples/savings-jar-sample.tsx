import { SavingsJar } from 'base-native/savings-jar'

import copy from '@/copy/savings-jar.json'

export function SavingsJarSample() {
  return (
    <SavingsJar
      label={copy.showcaseLabel}
      max={2000}
      showCaption={false}
      size="sm"
      value={1240}
    />
  )
}
