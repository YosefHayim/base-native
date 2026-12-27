import { Spinner } from 'base-native/spinner'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'

const quietMilliseconds = 200

interface PageWaitProps {
  isPageLoading: boolean
}

// The status is always there, also when it is empty: a screen reader only
// announces words that appear inside one it already knows.
export function PageWait({ isPageLoading }: PageWaitProps) {
  const [isWaitLong, setIsWaitLong] = useState(false)

  useEffect(
    function noticeLongWait() {
      if (isPageLoading == false) {
        return
      }

      function showSpinner() {
        setIsWaitLong(true)
      }

      const quietTimer = setTimeout(showSpinner, quietMilliseconds)

      return function endWait() {
        clearTimeout(quietTimer)
        setIsWaitLong(false)
      }
    },
    [isPageLoading],
  )

  return (
    <View aria-live="polite" role="status" style={looks.middle}>
      {isPageLoading && isWaitLong && (
        <>
          <View aria-hidden={true}>
            <Spinner entrance="none" size="lg" />
          </View>

          <Text style={looks.spokenWords}>{en.pageLoading}</Text>
        </>
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spokenWords: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
})
