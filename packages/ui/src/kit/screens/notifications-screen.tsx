import { useState } from 'react'
import { NotificationsScreen } from 'touchmade/notifications-screen'

import {
  loadNotifications,
  removeNotification,
  saveRead,
} from '../data/notifications-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function NotificationsPage({
  insets,
  openScreen,
  goBack,
}: KitScreenProps) {
  const [now] = useState(function readNow() {
    return new Date()
  })
  const {
    loaded: notifications,
    setLoaded,
    hasFailed,
    tryAgain,
  } = useLoaded(loadNotifications)

  if (notifications == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  function handleOpen(notificationId: string) {
    const opened = notifications?.find(function isOpened({ id }) {
      return id == notificationId
    })

    if (opened != null) {
      openScreen(opened.opens)
    }
  }

  function handleReadChange(ids: readonly string[], isRead: boolean) {
    const changed = notifications?.map(function changeRead(notification) {
      if (ids.includes(notification.id)) {
        return { ...notification, read: isRead }
      }

      return notification
    })

    setLoaded(changed ?? null)
    saveRead(ids, isRead)
  }

  function handleRemove(notificationId: string) {
    const kept = notifications?.filter(function isKept({ id }) {
      return id != notificationId
    })

    setLoaded(kept ?? null)
    removeNotification(notificationId)
  }

  return (
    <NotificationsScreen
      insets={insets}
      notifications={notifications}
      now={now}
      onBack={goBack}
      onOpen={handleOpen}
      onReadChange={handleReadChange}
      onRemove={handleRemove}
    />
  )
}
