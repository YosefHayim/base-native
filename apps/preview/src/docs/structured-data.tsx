// Only a website has search results, so a phone draws nothing here.
export function HomeStructuredData() {
  return null
}

interface ComponentStructuredDataProps {
  title: string
  // Without the address of the site, such as "/components/button".
  path: string
}

export function ComponentStructuredData(_props: ComponentStructuredDataProps) {
  return null
}
