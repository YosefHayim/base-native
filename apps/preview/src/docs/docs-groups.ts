import en from '../en.json'

export interface DocsLink {
  href:
    | '/'
    | '/components'
    | '/benchmark'
    | '/components/button'
    | '/components/text-field'
    | '/components/switch'
    | '/components/dialog'
    | '/components/skeleton'
  label: string
}

export interface DocsGroup {
  title: string
  links: DocsLink[]
}

export const docsGroups: DocsGroup[] = [
  {
    title: en.sectionsGroup,
    links: [
      { href: '/', label: en.introductionLink },
      { href: '/components', label: en.componentsLink },
      { href: '/benchmark', label: en.benchmarkLink },
    ],
  },
  {
    title: en.componentsGroup,
    links: [
      { href: '/components/button', label: en.buttonLink },
      { href: '/components/text-field', label: en.textFieldLink },
      { href: '/components/switch', label: en.switchLink },
      { href: '/components/dialog', label: en.dialogLink },
      { href: '/components/skeleton', label: en.skeletonLink },
    ],
  },
]
