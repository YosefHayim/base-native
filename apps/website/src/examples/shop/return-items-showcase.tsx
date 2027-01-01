import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ReturnItems, type ReturnPhoto } from 'touchmade/return-items'

import copy from '@/copy/return-items.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import {
  bowl,
  card,
  credit,
  mug,
  pickUp,
  print,
  reasons,
  returnDay,
  vase,
} from './return-items-order'

const SHOP_MILLISECONDS = 900
const TICK_MILLISECONDS = 200
const PROGRESS_STEP = 20
const FULL_PROGRESS = 100

export function ReturnItemsShowcase() {
  const [photos, setPhotos] = useState<readonly ReturnPhoto[]>([])
  const [round, setRound] = useState(1)
  const [isSent, setIsSent] = useState(false)

  const isAnyUploading = photos.some(function isUploading({ status }) {
    return status == 'uploading'
  })

  useEffect(
    function movePhotos() {
      if (isAnyUploading == false) {
        return
      }

      const timer = setInterval(function moveOn() {
        setPhotos(function moveAll(currentPhotos) {
          return currentPhotos.map(movePhoto)
        })
      }, TICK_MILLISECONDS)

      return function stopMoving() {
        clearInterval(timer)
      }
    },
    [isAnyUploading],
  )

  function addPhoto(itemId: string) {
    const photo: ReturnPhoto = {
      id: `${itemId}-${Date.now()}`,
      itemId,
      name: copy.photoName,
      kind: 'image',
      byteCount: 1_258_291,
      progress: 0,
      status: 'uploading',
      statusLabel: copy.uploading,
    }

    setPhotos([...photos, photo])
  }

  function removePhoto(photoId: string) {
    const otherPhotos = photos.filter(function isOther({ id }) {
      return id != photoId
    })

    setPhotos(otherPhotos)
  }

  async function askShop() {
    await wait(SHOP_MILLISECONDS)
    setIsSent(true)
  }

  function startAgain() {
    setPhotos([])
    setIsSent(false)
    setRound(round + 1)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <ReturnItems
        currency="USD"
        entrance="none"
        items={[mug, bowl, vase, print]}
        key={round}
        locale={copy.locale}
        photos={photos}
        reasons={reasons}
        refunds={[card, credit, pickUp]}
        today={returnDay}
        onAddPhoto={addPhoto}
        onRemovePhoto={removePhoto}
        onSend={askShop}
      />

      {isSent && (
        <Button
          label={copy.startAgain}
          size="sm"
          variant="outline"
          onPress={startAgain}
        />
      )}
    </ShowcaseSheet>
  )
}

function movePhoto(photo: ReturnPhoto): ReturnPhoto {
  if (photo.status != 'uploading') {
    return photo
  }

  const progress = photo.progress + PROGRESS_STEP

  if (progress < FULL_PROGRESS) {
    return { ...photo, progress }
  }

  return {
    ...photo,
    progress: FULL_PROGRESS,
    status: 'complete',
    statusLabel: copy.arrived,
  }
}

function wait(milliseconds: number): Promise<void> {
  return new Promise(function waitForTimer(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
