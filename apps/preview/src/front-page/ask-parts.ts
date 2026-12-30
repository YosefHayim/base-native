import { type ComponentType, lazy } from 'react'

// The live part each request adds, keyed by the name the command takes.
export const askedParts: Record<string, ComponentType> = {
  'date-picker': lazy(async function loadPart() {
    const part = await import('@/examples/dates-and-times/date-picker-showcase')

    return { default: part.DatePickerShowcase }
  }),
  'chat-input': lazy(async function loadPart() {
    const part = await import('@/examples/chat/chat-input-showcase')

    return { default: part.ChatInputShowcase }
  }),
  'rating-stars': lazy(async function loadPart() {
    const part = await import('@/examples/choices/rating-showcase')

    return { default: part.RatingShowcase }
  }),
  'confirm-slider': lazy(async function loadPart() {
    const part = await import('@/examples/buttons/confirm-slider-showcase')

    return { default: part.ConfirmSliderShowcase }
  }),
  'search-bar': lazy(async function loadPart() {
    const part = await import('@/examples/fields/search-bar-showcase')

    return { default: part.SearchBarShowcase }
  }),
  poll: lazy(async function loadPart() {
    const part = await import('@/examples/choices/poll-showcase')

    return { default: part.PollShowcase }
  }),
  'password-field': lazy(async function loadPart() {
    const part = await import('@/examples/fields/password-field-showcase')

    return { default: part.PasswordFieldShowcase }
  }),
  chart: lazy(async function loadPart() {
    const part = await import('@/examples/charts/chart-showcase')

    return { default: part.ChartShowcase }
  }),
  'phone-field': lazy(async function loadPart() {
    const part = await import('@/examples/fields/phone-field-showcase')

    return { default: part.PhoneFieldShowcase }
  }),
  'input-otp': lazy(async function loadPart() {
    const part = await import('@/examples/fields/input-otp-showcase')

    return { default: part.InputOTPShowcase }
  }),
  'number-keypad': lazy(async function loadPart() {
    const part = await import('@/examples/fields/number-keypad-showcase')

    return { default: part.NumberKeypadShowcase }
  }),
  'color-picker': lazy(async function loadPart() {
    const part = await import('@/examples/choices/color-picker-showcase')

    return { default: part.ColorPickerShowcase }
  }),
  'signature-pad': lazy(async function loadPart() {
    const part = await import('@/examples/fields/signature-pad-showcase')

    return { default: part.SignaturePadShowcase }
  }),
  'audio-player': lazy(async function loadPart() {
    const part = await import('@/examples/media/audio-player-showcase')

    return { default: part.AudioPlayerShowcase }
  }),
  'guest-picker': lazy(async function loadPart() {
    const part = await import('@/examples/choices/guest-picker-showcase')

    return { default: part.GuestPickerShowcase }
  }),
  'kanban-board': lazy(async function loadPart() {
    const part = await import(
      '@/examples/lists-and-tables/kanban-board-showcase'
    )

    return { default: part.KanbanBoardShowcase }
  }),
}
