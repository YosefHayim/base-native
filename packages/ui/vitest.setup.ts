import { vi } from 'vitest'

vi.mock('react-native', async function loadStub() {
  return await import('./react-native-stub')
})

vi.mock('react-native-svg', async function loadSvgStub() {
  return await import('./react-native-svg-stub')
})
