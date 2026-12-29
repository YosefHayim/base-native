import type { PageSection } from '@/docs/component-page/section-bar'

export interface GuideContentsProps {
  sections: readonly PageSection[]
}

// Links inside one long page are a web pattern. The native gallery has none.
export function GuideContents(_props: GuideContentsProps) {
  return null
}
