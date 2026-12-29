import { usePathname } from 'expo-router'
import { useContext, useEffect } from 'react'
import { PageArrivalContext } from '@/docs/shell/page-arrival'
import type { CatalogueHref } from './component-groups'
import { loadedCardPictures } from './loaded-card-pictures'

// The page stands there with the copies from its build, but the pictures behind
// them are lost. The frame says so, like for a page that didn't load.
export function useReportLostCardPictures() {
  const pathname = usePathname()
  const reportNews = useContext(PageArrivalContext)

  useEffect(
    function followLostCardPictures() {
      const lostHrefs = new Set<CatalogueHref>()

      async function loadAgain() {
        reportNews({ pathname, loadAgain: null })
        loadedCardPictures.forgetLost()

        for (const href of lostHrefs) {
          loadedCardPictures.loadAhead(href)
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
          if (loadedCardPictures.find(href) != null) {
            lostHrefs.delete(href)
          }
        }

        if (lostHrefs.size == 0) {
          reportNews({ pathname, loadAgain: null })
        }
      }

      const stopFollowingLosses = loadedCardPictures.followLosses(noticeLoss)
      const stopFollowingArrivals =
        loadedCardPictures.followArrivals(noticeArrival)

      return function stopFollowing() {
        stopFollowingLosses()
        stopFollowingArrivals()
      }
    },
    [pathname, reportNews],
  )
}
