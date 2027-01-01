import { describe, expect, it } from 'vitest'

import { hasEmailShape } from './email-address'

describe('email address', function describeEmail() {
  it('accepts a whole address, also with spaces around it', function check() {
    expect(hasEmailShape('noa@example.com')).toBe(true)
    expect(hasEmailShape(' noa.levi+club@mail.example.co.il ')).toBe(true)
  })

  it('refuses an address with a missing part', function check() {
    expect(hasEmailShape('')).toBe(false)
    expect(hasEmailShape('noa')).toBe(false)
    expect(hasEmailShape('@example.com')).toBe(false)
    expect(hasEmailShape('noa@')).toBe(false)
    expect(hasEmailShape('noa@example')).toBe(false)
    expect(hasEmailShape('noa@example.')).toBe(false)
    expect(hasEmailShape('noa@example..com')).toBe(false)
    expect(hasEmailShape('noa levi@example.com')).toBe(false)
    expect(hasEmailShape('noa@levi@example.com')).toBe(false)
  })
})
