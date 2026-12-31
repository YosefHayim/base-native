import { createContext } from 'react'

import type { ChartConfig } from './parts'

export const SharedChart = createContext<ChartConfig | null>(null)
