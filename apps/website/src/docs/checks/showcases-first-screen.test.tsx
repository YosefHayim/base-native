import type { ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { ModelSelectorShowcase } from '@/components/ai/model-selector/showcase'
import { FloatingToolbarShowcase } from '@/components/buttons/floating-toolbar/showcase'
import { SortableGridShowcase } from '@/components/layout/sortable-grid/showcase'
import { VideoTrimmerShowcase } from '@/components/media/video-trimmer/showcase'

const showcases: [string, ComponentType][] = [
  ['floating toolbar', FloatingToolbarShowcase],
  ['model selector', ModelSelectorShowcase],
  ['sortable grid', SortableGridShowcase],
  ['video trimmer', VideoTrimmerShowcase],
]

// Hidden parts would only fade in once the code of the page has run.
function isThereAtOnce(_name: string, Showcase: ComponentType) {
  const firstScreen = renderToStaticMarkup(<Showcase />)
  // Empty plates, such as the shadow under a photo that is picked up.
  const contentOnly = firstScreen.replaceAll('opacity:0"></div>', '')

  expect(contentOnly).not.toContain('opacity:0;')
  expect(contentOnly).not.toContain('opacity:0"')
}

describe('the first screen of an example', function describeFirstScreen() {
  test.each(showcases)('shows the %s at once', isThereAtOnce)
})
