import { usePathname } from 'expo-router'
import { useContext, useEffect } from 'react'

import type { CatalogueHref } from './component-groups'
import { loadedSamples } from './loaded-samples'
import { PageArrivalContext } from './page-arrival'

// The page stands there with the pictures from its build, but the samples behind
// them are lost. The frame says so, like for a page that didn't load.
export function useReportLostSamples() {
  const pathname = usePathname()
  const reportNews = useContext(PageArrivalContext)

  useEffect(
    function followLostSamples() {
      const lostHrefs = new Set<CatalogueHref>()

      async function loadAgain() {
        reportNews({ pathname, loadAgain: null })
        loadedSamples.forgetLost()

        for (const href of lostHrefs) {
          loadedSamples.loadAhead(href)
        }
      }

      function noticeLoss(href: CatalogueHref) {
        lostHrefs.add(href)
        reportNews({ pathname, loadAgain })
      }

      function noticeArrival() {
        if (lostHrefs.size == 0) {
          return
        }

        for (const href of lostHrefs) {
          if (loadedSamples.find(href) != null) {
            lostHrefs.delete(href)
          }
        }

        if (lostHrefs.size == 0) {
          reportNews({ pathname, loadAgain: null })
        }
      }

      const stopFollowingLosses = loadedSamples.followLosses(noticeLoss)
      const stopFollowingArrivals = loadedSamples.followArrivals(noticeArrival)

      return function stopFollowing() {
        stopFollowingLosses()
        stopFollowingArrivals()
      }
    },
    [pathname, reportNews],
  )
}
