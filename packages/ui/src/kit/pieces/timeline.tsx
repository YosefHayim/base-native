import { Timeline, type TimelineMoment } from 'touchmade/timeline'

const moments: TimelineMoment[] = [
  {
    id: 'planned',
    title: 'Planned',
    detail: 'Everybody said yes',
    whenLabel: 'Monday',
    status: 'done',
  },
  {
    id: 'today',
    title: 'Getting ready',
    detail: 'Two things are left',
    whenLabel: 'Today',
    status: 'current',
  },
  {
    id: 'start',
    title: 'We start',
    detail: 'At nine in the morning',
    whenLabel: 'Friday',
    status: 'upcoming',
  },
]

export function TimelinePiece() {
  return <Timeline moments={moments} />
}
