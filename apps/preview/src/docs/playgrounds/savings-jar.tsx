import { SavingsJar } from 'base-native/savings-jar'

import copy from '@/copy/savings-jar.json'

import { createPlayground } from '../playground-section/playground'

export const savingsJarPlayground = createPlayground({
  control: SavingsJar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/savings-jar': { SavingsJar },
  },
  start: <SavingsJar />,
})
