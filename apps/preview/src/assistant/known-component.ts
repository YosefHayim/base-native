import { catalogueEntries } from '@/docs/catalogue/catalogue'

// Nothing when this page was opened before the component came to the website.
export function findKnownComponent(name: string) {
  return catalogueEntries.find(function hasName({ href }) {
    return href == `/components/${name}`
  })
}
