import { type ComponentRef, useEffect, useRef } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { KitApp } from 'touchmade/kit/kit-app'
import { Text } from 'touchmade/text'

import copy from '@/copy/app-kit.json'
import { FULL_PHONE_INSETS } from '@/docs/stages/phone-stage'

import { pieces, screens } from './every-kit-part'
import { PhoneFoot } from './phone-foot'
import { isScreenName } from './use-kit-picks'

interface KitPhoneAppProps {
  picks: readonly string[]
  pickedName: string | null
}

// The same files that the command puts into an app, on the phone of the page.
export function KitPhoneApp({ picks, pickedName }: KitPhoneAppProps) {
  const styles = useStyles(createStyles)
  const phoneRef = useRef<ComponentRef<typeof View>>(null)

  function isPicked({ name }: { name: string }) {
    return picks.includes(name)
  }

  const pickedPieces = pieces.filter(isPicked)
  const placeOfNewPiece = pickedPieces.findIndex(function isNew({ name }) {
    return name == pickedName
  })

  // A long app would hide what was just picked below the edge of the phone.
  useEffect(
    function goToNewPiece() {
      const phone: unknown = phoneRef.current

      if (Platform.OS != 'web' || phone instanceof HTMLElement == false) {
        return
      }

      const scroller = phone.firstElementChild
      const content = scroller?.firstElementChild
      // The title of the app stands before the first piece.
      const newPiece = content?.children[placeOfNewPiece + 1]

      if (
        placeOfNewPiece < 0 ||
        scroller == null ||
        content == null ||
        newPiece instanceof HTMLElement == false
      ) {
        return
      }

      // A chart knows its height a moment later, and moves what is below it.
      const observer = new ResizeObserver(function showNewPiece() {
        scroller.scrollTop = newPiece.offsetTop - ROOM_ABOVE_NEW_PIECE
      })

      function stopFollowing() {
        observer.disconnect()
      }

      observer.observe(content)
      const timer = setTimeout(stopFollowing, SETTLE_MILLISECONDS)

      return function stopAtOnce() {
        clearTimeout(timer)
        stopFollowing()
      }
    },
    [placeOfNewPiece],
  )

  if (picks.length == 0) {
    return <EmptyPhone />
  }

  let firstScreen: string | undefined

  if (pickedName != null && isScreenName(pickedName)) {
    firstScreen = pickedName
  }

  return (
    <View ref={phoneRef} style={styles.app}>
      <KitApp
        firstScreen={firstScreen}
        insets={FULL_PHONE_INSETS}
        pieces={pickedPieces}
        screens={screens.filter(isPicked)}
      />
      <PhoneFoot />
    </View>
  )
}

const ROOM_ABOVE_NEW_PIECE = 260
// After this the phone belongs to the person who scrolls it.
const SETTLE_MILLISECONDS = 600

function EmptyPhone() {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.glass}>
      <Text style={styles.title}>{copy.emptyPhoneTitle}</Text>
      <Text style={styles.line}>{copy.emptyPhoneLine}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    app: {
      flex: 1,
    },
    glass: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 40,
      backgroundColor: design.background,
    },
    title: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
