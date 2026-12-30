import copy from '@/copy/thank-you.json'
import { writeTabTitle } from '@/docs/shell/page-metadata'
import { PageTitle } from '@/docs/shell/page-title'
import { ThankYouScreen } from '@/pages/site/thank-you-screen'

// Polar sends a buyer here. Without a main address the page stays out of the
// sitemap, and the build keeps it out of search.
export function generateMetadata() {
  return {
    title: writeTabTitle(copy.tabTitle),
    description: copy.searchDescription,
  }
}

export default function ThankYouRoute() {
  return (
    <>
      <PageTitle title={copy.tabTitle} />
      <ThankYouScreen />
    </>
  )
}
