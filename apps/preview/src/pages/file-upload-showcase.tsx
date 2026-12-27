import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { FileUpload, type UploadFile } from 'base-native/file-upload'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/file-upload.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Receipt {
  id: string
  name: string
  byteCount: number
  progress: number
  isDropped: boolean
}

const PROGRESS_STEP = 10
const DROP_POINT = 60
const FULL_PROGRESS = 100
const TICK_MILLISECONDS = 200

const trainTicket: Receipt = {
  id: 'train',
  name: copy.showcaseTrain,
  byteCount: 188_416,
  progress: FULL_PROGRESS,
  isDropped: false,
}

const laterReceipts: readonly Receipt[] = [
  {
    id: 'hotel',
    name: copy.showcaseHotel,
    byteCount: 1_258_291,
    progress: 0,
    isDropped: false,
  },
  {
    id: 'dinner',
    name: copy.showcaseDinner,
    byteCount: 2_411_724,
    progress: 0,
    isDropped: false,
  },
]

export function FileUploadShowcase() {
  const [receipts, setReceipts] = useState<readonly Receipt[]>([trainTicket])
  const [isSent, setIsSent] = useState(false)

  const uploadingReceipts = receipts.filter(isUploading)
  const isAnyUploading = uploadingReceipts.length > 0
  const finishedReceipts = receipts.filter(isFinished)
  const isReadyToSend =
    receipts.length > 0 && finishedReceipts.length == receipts.length

  function handleAddPress() {
    const nextReceipt = laterReceipts.find(isNotListed)

    if (nextReceipt == null) {
      return
    }

    setReceipts([...receipts, nextReceipt])
    setIsSent(false)
  }

  function isNotListed(candidate: Receipt) {
    return receipts.every(function hasOtherId(listed) {
      return listed.id != candidate.id
    })
  }

  function handleRemove(fileId: string) {
    const keptReceipts = receipts.filter(function isKept(receipt) {
      return receipt.id != fileId
    })

    setReceipts(keptReceipts)
    setIsSent(false)
  }

  function handleRetry(fileId: string) {
    const retriedReceipts = receipts.map(function restart(receipt) {
      if (receipt.id == fileId) {
        return { ...receipt, progress: DROP_POINT + PROGRESS_STEP }
      }

      return receipt
    })

    setReceipts(retriedReceipts)
  }

  function handleSendPress() {
    setIsSent(true)
  }

  useEffect(
    function advanceUploads() {
      if (isAnyUploading == false) {
        return
      }

      const timer = setInterval(function addProgress() {
        setReceipts(function advanceAll(currentReceipts) {
          return currentReceipts.map(advanceReceipt)
        })
      }, TICK_MILLISECONDS)

      return function stopTimer() {
        clearInterval(timer)
      }
    },
    [isAnyUploading],
  )

  const files = receipts.map(toUploadFile)
  const sendLabel = pickSendLabel(isSent)

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <CrossFade name={String(receipts.length)}>
        <FileUpload
          entrance="none"
          files={files}
          hint={copy.showcaseHint}
          onPress={handleAddPress}
          onRemove={handleRemove}
          onRetry={handleRetry}
          prompt={copy.showcasePrompt}
          retryLabel={copy.retry}
        />
      </CrossFade>

      <Button
        entrance="none"
        disabled={isReadyToSend == false || isSent}
        label={sendLabel}
        onPress={handleSendPress}
      />
    </ShowcaseSheet>
  )
}

function isFinished(receipt: Receipt) {
  return receipt.progress == FULL_PROGRESS
}

// The dinner receipt loses its connection once, to show the retry.
function isStalled(receipt: Receipt) {
  return receipt.isDropped && receipt.progress == DROP_POINT
}

function isUploading(receipt: Receipt) {
  return isFinished(receipt) == false && isStalled(receipt) == false
}

function advanceReceipt(receipt: Receipt): Receipt {
  if (isUploading(receipt) == false) {
    return receipt
  }

  const progress = receipt.progress + PROGRESS_STEP
  const isDropped = receipt.id == 'dinner' && progress == DROP_POINT

  return { ...receipt, progress, isDropped }
}

function toUploadFile(receipt: Receipt): UploadFile {
  const shared = {
    id: receipt.id,
    name: receipt.name,
    kind: 'pdf',
    byteCount: receipt.byteCount,
    progress: receipt.progress,
  }

  if (isFinished(receipt)) {
    return { ...shared, status: 'complete', statusLabel: copy.complete }
  }

  if (isStalled(receipt)) {
    return { ...shared, status: 'failed', statusLabel: copy.showcaseDropped }
  }

  return { ...shared, status: 'uploading', statusLabel: copy.uploading }
}

function pickSendLabel(isSent: boolean) {
  if (isSent) {
    return copy.showcaseSent
  }

  return copy.showcaseSend
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
