import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { BOOKING_COMPONENT_COUNT } from './used-components.ts'

// Imported like components, but they draw nothing on their own.
const HELPERS = ['design', 'calendar-days', 'image-cropper-crop']
const folder = new URL('./booking-app/', import.meta.url)

function listImports(fileName: string) {
  const code = readFileSync(new URL(fileName, folder), 'utf8')
  const [, ...afterImports] = code.split("from 'touchmade/")

  return afterImports.map(function readName(rest) {
    const [componentName = ''] = rest.split("'")

    return componentName
  })
}

describe('the numbers on the pricing page', function describeNumbers() {
  it('states as many components as the screens of the app really import', function checkComponents() {
    const codeFiles = readdirSync(folder).filter(function isCode(fileName) {
      return fileName.endsWith('.tsx') || fileName.endsWith('.ts')
    })
    const componentNames = codeFiles
      .flatMap(listImports)
      .filter(function isComponent(name) {
        return HELPERS.includes(name) == false
      })

    expect(new Set(componentNames).size).toBe(BOOKING_COMPONENT_COUNT)
  })
})
