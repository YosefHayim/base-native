import copy from '@/copy/notifications-screen.json'
import { NotificationsExample } from '@/docs/notifications-example'
import { ScreenPhone } from '@/docs/screen-phone'

export function NotificationsScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <NotificationsExample />
    </ScreenPhone>
  )
}
