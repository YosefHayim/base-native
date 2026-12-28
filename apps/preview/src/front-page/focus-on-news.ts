export const NEWS_ID = 'rows-news'

// The button of the waiting list leads to the one field for an email.
export function focusOnNews() {
  const news = document.getElementById(NEWS_ID)

  news?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  news?.querySelector('input')?.focus({ preventScroll: true })
}
