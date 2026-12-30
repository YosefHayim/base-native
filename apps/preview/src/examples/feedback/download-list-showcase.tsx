import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type Download, DownloadList } from 'touchmade/download-list'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/download-list.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import {
  changeConnection,
  changeDownload,
  receiveBytes,
  removeDownload,
  startPretendedDownloads,
} from './pretended-downloads'

const STEP_MILLISECONDS = 350
const BYTES_IN_A_STEP = 6_400_000
const FREE_BYTES_AT_FIRST = 1_900_000_000

export function DownloadListShowcase() {
  const [phone, setPhone] = useState(startPretendedDownloads)
  const [isOnline, setIsOnline] = useState(true)
  const [openedTitle, setOpenedTitle] = useState('')

  const isGoingOn = phone.downloads.some(function goesOn({ state }) {
    return state == 'waiting' || state == 'downloading'
  })

  useEffect(
    function receiveStepByStep() {
      if (isOnline == false || isGoingOn == false) {
        return
      }

      const receiving = setInterval(function receiveNextBytes() {
        setPhone(function addBytes(earlier) {
          return receiveBytes(earlier, BYTES_IN_A_STEP)
        })
      }, STEP_MILLISECONDS)

      return function stopReceiving() {
        clearInterval(receiving)
      }
    },
    [isOnline, isGoingOn],
  )

  const usedBytes = phone.downloads.reduce(function addBytes(sum, download) {
    return sum + download.receivedBytes
  }, 0)

  function change(downloadId: string, nextState: Partial<Download>) {
    setPhone(function changeOne(earlier) {
      return changeDownload(earlier, downloadId, nextState)
    })
  }

  function goOn(downloadId: string) {
    change(downloadId, {
      state: 'waiting',
      pausedBy: undefined,
      failedBy: undefined,
    })
  }

  function startAgain() {
    setPhone(startPretendedDownloads())
    setIsOnline(true)
    setOpenedTitle('')
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <View style={styles.connection}>
          <Text style={styles.note}>{copy.showcaseConnection}</Text>
          <Switch
            checked={isOnline}
            entrance="none"
            label={copy.showcaseConnection}
            onCheckedChange={function changeInternet(nextOnline) {
              setIsOnline(nextOnline)
              setPhone(changeConnection(phone, nextOnline))
            }}
          />
        </View>
      </View>

      <DownloadList
        downloads={phone.downloads}
        entrance="none"
        freeBytes={FREE_BYTES_AT_FIRST - usedBytes}
        onContinue={goOn}
        onOpen={function showOpened(downloadId) {
          const opened = phone.downloads.find(function isOpened(download) {
            return download.id == downloadId
          })

          setOpenedTitle(opened?.title ?? '')
        }}
        onPause={function pause(downloadId) {
          change(downloadId, { state: 'paused', pausedBy: 'person' })
        }}
        onRemove={function remove(downloadId) {
          setPhone(removeDownload(phone, downloadId))
        }}
        onRetry={goOn}
      />

      {openedTitle != '' && (
        <Text
          style={styles.note}
        >{`${openedTitle} ${copy.showcaseOpened}`}</Text>
      )}

      <Button
        entrance="none"
        label={copy.showcaseRestart}
        size="sm"
        variant="ghost"
        onPress={startAgain}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  connection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
