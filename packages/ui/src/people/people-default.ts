import type { PeopleLook } from './people-look'
import { softPeople } from './people-soft/people-soft'

// Drawn when the design names no look. If your app only uses another look, name
// it here too, and people-soft leaves your app.
export const defaultPeople: PeopleLook = softPeople
