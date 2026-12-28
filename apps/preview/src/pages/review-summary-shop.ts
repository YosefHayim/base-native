import type { Review } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'

export const helpfulGood: Review = {
  id: 'marit',
  author: copy.goodAuthor,
  stars: 5,
  title: copy.goodTitle,
  text: copy.goodText,
  date: '2027-02-14',
  detail: copy.goodDetail,
  helpfulCount: 48,
}

export const helpfulCritical: Review = {
  id: 'jonas',
  author: copy.criticalAuthor,
  stars: 2,
  title: copy.criticalTitle,
  text: copy.criticalText,
  date: '2027-01-22',
  detail: copy.criticalDetail,
  helpfulCount: 63,
}
