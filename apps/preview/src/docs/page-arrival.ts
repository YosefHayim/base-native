import { usePathname } from 'expo-router'
import { createContext, useContext, useLayoutEffect, useState } from 'react'

// The router loads the code of a page when it is first opened, and shows
// nothing until then. On the web it ignores a SuspenseFallback of our own, so
// each page tells the frame around it that it has arrived.
export const PageArrivalContext = createContext(ignoreArrival)

function ignoreArrival(_pathname: string) {}

export function useReportPageArrival() {
  const pathname = usePathname()
  const reportArrival = useContext(PageArrivalContext)

  useLayoutEffect(
    function tellTheFrame() {
      reportArrival(pathname)
    },
    [pathname, reportArrival],
  )
}

export function usePageArrival() {
  const pathname = usePathname()
  const [arrivedPathname, reportArrival] = useState(pathname)

  return { isPageLoading: arrivedPathname != pathname, reportArrival }
}
