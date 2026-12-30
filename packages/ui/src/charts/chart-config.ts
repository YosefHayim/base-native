import { createContext } from 'react'

import type { ChartConfig } from './chart'

export const SharedChart = createContext<ChartConfig | null>(null)
