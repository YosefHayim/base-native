import { usePathname } from 'expo-router'
import { createContext, useContext, useLayoutEffect, useState } from 'react'

// Loads a page once more after it was lost on the way.
type LoadAgain = () => Promise<void>

interface PageNews {
  pathname: string
  loadAgain: LoadAgain | null
}

type ReportNews = (news: PageNews) => void

// The router loads the code of a page when it is first opened, and shows
// nothing until then. On the web it ignores a SuspenseFallback of our own, so
// each page tells the frame around it that it has arrived, or that it is lost.
export const PageArrivalContext = createContext<ReportNews>(ignoreNews)

function ignoreNews(_news: PageNews) {}

export function useReportPageArrival() {
  useReportNews(null)
}

export function useReportPageLoss(loadAgain: LoadAgain) {
  useReportNews(loadAgain)
}

function useReportNews(loadAgain: LoadAgain | null) {
  const pathname = usePathname()
  const reportNews = useContext(PageArrivalContext)

  useLayoutEffect(
    function tellTheFrame() {
      reportNews({ pathname, loadAgain })
    },
    [pathname, loadAgain, reportNews],
  )
}

export function usePageArrival() {
  const pathname = usePathname()
  const [lastNews, reportNews] = useState<PageNews>({
    pathname,
    loadAgain: null,
  })

  const isPageLoading = lastNews.pathname != pathname
  const loadAgain = lastNews.loadAgain
  const isPageLost = isPageLoading == false && loadAgain != null

  function tryAgain() {
    reportNews({ pathname: '', loadAgain: null })
    loadAgain?.()
  }

  return { isPageLoading, isPageLost, reportNews, tryAgain }
}
