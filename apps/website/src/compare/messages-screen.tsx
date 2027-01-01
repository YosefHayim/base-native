import { MessagesApp } from '@/front-page/app-phone-screens'

export function MessagesScreen() {
  return <MessagesApp onRetried={function stayOnline() {}} status="ready" />
}
