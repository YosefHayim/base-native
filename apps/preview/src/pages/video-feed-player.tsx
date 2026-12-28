import { useRef, useState } from 'react'
import {
  type ClipState,
  type FeedAction,
  type FeedClip,
  VideoFeed,
} from 'touchmade/video-feed'

import copy from '@/copy/video-feed.json'
import { FeedFilm, type FilmSeek } from '@/sound/feed-film'
import { type Film, films } from '@/sound/films'

type FilmName = 'sea' | 'train' | 'snow'

interface FilmClip extends FeedClip {
  film: FilmName
}

interface FilmFeedProps {
  height: number
  startsWith?: FilmName
  playing?: boolean
  // Without them only the film and its words are left.
  hasControls?: boolean
}

const filmsOfClips: Record<FilmName, Film> = films

export const FILM_CLIPS: readonly FilmClip[] = [
  { ...copy.clips.sea, id: 'sea', film: 'sea' },
  { ...copy.clips.train, id: 'train', film: 'train' },
  { ...copy.clips.snow, id: 'snow', film: 'snow' },
]

// A small app around the feed: it plays the films and counts the likes.
export function FilmFeed({
  height,
  startsWith = 'sea',
  playing = false,
  hasControls = true,
}: FilmFeedProps) {
  const [shownId, setShownId] = useState<string>(startsWith)
  const [isPlaying, setIsPlaying] = useState(playing)
  const [isMuted, setIsMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [seek, setSeek] = useState<FilmSeek | null>(null)
  const [likedIds, setLikedIds] = useState<readonly string[]>([])
  const [savedIds, setSavedIds] = useState<readonly string[]>([])
  const hasPlayed = useRef(playing)
  const isMovingToAnother = useRef(false)

  function showClip(clipId: string) {
    isMovingToAnother.current = true
    setShownId(clipId)
    setProgress(0)
    setSeek(null)
  }

  // The feed plays every clip it moves to. Here the first one waits for a
  // press, because nothing on this website plays before it.
  function changePlaying(isWanted: boolean) {
    const isOnlyLooking =
      isMovingToAnother.current && hasPlayed.current == false

    isMovingToAnother.current = false

    if (isOnlyLooking) {
      return
    }

    hasPlayed.current = true
    setIsPlaying(isWanted)
  }

  function stopPlaying() {
    setIsPlaying(false)
  }

  function moveTo(share: number) {
    setProgress(share)
    setSeek({ share, number: (seek?.number ?? 0) + 1 })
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

    if (actionId == 'sound') {
      setIsMuted(isMuted == false)
    }
  }

  function listActions(clip: FilmClip): readonly FeedAction[] {
    const isLiked = likedIds.includes(clip.id)
    const soundAction: FeedAction = {
      id: 'sound',
      icon: 'volume',
      label: copy.muteLabel,
    }

    if (isMuted) {
      soundAction.icon = 'mute'
      soundAction.label = copy.unmuteLabel
    }

    return [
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
        pressed: savedIds.includes(clip.id),
      },
      soundAction,
    ]
  }

  const clips = FILM_CLIPS.map(function addControls(clip): FilmClip {
    if (hasControls == false) {
      return clip
    }

    return {
      ...clip,
      actions: listActions(clip),
      seconds: filmsOfClips[clip.film].seconds,
    }
  })

  function showFilm(clip: FilmClip, { playing: isClipPlaying }: ClipState) {
    let seekOfClip: FilmSeek | null = null

    if (clip.id == shownId) {
      seekOfClip = seek
    }

    return (
      <FeedFilm
        film={filmsOfClips[clip.film]}
        isMuted={isMuted}
        onProgress={setProgress}
        onStopped={stopPlaying}
        playing={isClipPlaying}
        seek={seekOfClip}
      />
    )
  }

  return (
    <VideoFeed
      arrows={hasControls}
      clips={clips}
      height={height}
      label={copy.sampleLabel}
      locale="en"
      onActionPress={pressAction}
      onLike={likeClip}
      onPlayingChange={changePlaying}
      onSeek={moveTo}
      onValueChange={showClip}
      playing={isPlaying}
      progress={progress}
      renderClip={showFilm}
      value={shownId}
    />
  )
}

function toggleId(ids: readonly string[], pressedId: string) {
  if (ids.includes(pressedId)) {
    return ids.filter(function isOther(id) {
      return id != pressedId
    })
  }

  return [...ids, pressedId]
}
