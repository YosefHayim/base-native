import { createContext } from 'react'

import type { ChartConfig } from './chart-parts'

export const SharedChart = createContext<ChartConfig | null>(null)
