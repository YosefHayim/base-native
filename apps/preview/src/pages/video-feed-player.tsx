import {
  type ClipState,
  type FeedClip,
  VideoFeed,
} from 'base-native/video-feed'
import { useEffect, useState } from 'react'

import copy from '@/copy/video-feed.json'

import { Film, type FilmName } from './video-feed-films'

interface FilmClip extends FeedClip {
  film: FilmName
  seconds: number
}

interface FilmFeedProps {
  height: number
  playing?: boolean
}

export const FILM_CLIPS: readonly FilmClip[] = [
  { ...copy.clips.sea, id: 'sea', film: 'sea' },
  { ...copy.clips.train, id: 'train', film: 'train' },
  { ...copy.clips.snow, id: 'snow', film: 'snow' },
]

const TICK_MILLISECONDS = 250

// A small app around the feed: it counts the seconds a real video would tell.
export function FilmFeed({ height, playing = true }: FilmFeedProps) {
  const [shownId, setShownId] = useState('sea')
  const [isPlaying, setIsPlaying] = useState(playing)
  const [progress, setProgress] = useState(0)
  const [likedIds, setLikedIds] = useState<readonly string[]>([])
  const [savedIds, setSavedIds] = useState<readonly string[]>([])

  const shownClip = FILM_CLIPS.find(function isShown(clip) {
    return clip.id == shownId
  })
  const shownSeconds = shownClip?.seconds ?? 1

  useEffect(
    function countSeconds() {
      if (isPlaying == false) {
        return
      }

      const ticks = setInterval(function moveOn() {
        setProgress(function addTick(oldProgress) {
          return (oldProgress + TICK_MILLISECONDS / 1000 / shownSeconds) % 1
        })
      }, TICK_MILLISECONDS)

      return function stopCounting() {
        clearInterval(ticks)
      }
    },
    [isPlaying, shownSeconds],
  )

  function showClip(clipId: string) {
    setShownId(clipId)
    setProgress(0)
  }

  function likeClip(clip: FilmClip) {
    setLikedIds([...new Set([...likedIds, clip.id])])
  }

  function pressAction(actionId: string, clip: FilmClip) {
    if (actionId == 'like') {
      setLikedIds(toggleId(likedIds, clip.id))
    }

    if (actionId == 'save') {
      setSavedIds(toggleId(savedIds, clip.id))
    }
  }

  const clips = FILM_CLIPS.map(function addActions(clip): FilmClip {
    const isLiked = likedIds.includes(clip.id)
    const isSaved = savedIds.includes(clip.id)

    return {
      ...clip,
      actions: [
        {
          id: 'like',
          icon: 'heart',
          label: copy.likeLabel,
          count: copy.likesBefore[clip.film] + Number(isLiked),
          pressed: isLiked,
        },
        {
          id: 'comment',
          icon: 'comment',
          label: copy.commentLabel,
          count: copy.commentCounts[clip.film],
        },
        {
          id: 'save',
          icon: 'bookmark',
          label: copy.saveLabel,
          pressed: isSaved,
        },
      ],
    }
  })

  return (
    <VideoFeed
      clips={clips}
      height={height}
      label={copy.sampleLabel}
      locale="en"
      onActionPress={pressAction}
      onLike={likeClip}
      onPlayingChange={setIsPlaying}
      onSeek={setProgress}
      onValueChange={showClip}
      playing={isPlaying}
      progress={progress}
      renderClip={drawFilm}
      value={shownId}
    />
  )
}

export function drawFilm(clip: FilmClip, { playing }: ClipState) {
  return <Film film={clip.film} playing={playing} />
}

function toggleId(ids: readonly string[], pressedId: string) {
  if (ids.includes(pressedId)) {
    return ids.filter(function isOther(id) {
      return id != pressedId
    })
  }

  return [...ids, pressedId]
}
