import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

const periods = ['Day', 'Week', 'Month']

export function ToggleGroupPiece() {
  return (
    <ToggleGroup defaultValue="Week" label="Period" type="single">
      {periods.map(function showPeriod(period) {
        return (
          <ToggleGroupItem key={period} value={period}>
            {period}
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}
