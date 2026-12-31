import { priceList } from './price-list'
import { priceRules } from './price-rules'
import words from './price-words.json'
import type { PriceRow } from './prices'

interface PriceTableProps {
  hasTemplates: boolean
}

export function PriceTable({ hasTemplates }: PriceTableProps) {
  const { libraryRows, templateRows, checkedOn } = priceList

  return (
    <div className="price-table">
      <style>{priceRules}</style>
      <p>{words.line.replace('{checkedOn}', checkedOn)}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">{words.library}</th>
            <th scope="col">{words.once}</th>
            <th scope="col">{words.subscription}</th>
          </tr>
        </thead>
        <tbody>
          {libraryRows.map(function showLibrary(row, place) {
            return <Row isOurs={place == 0} key={row.name} row={row} />
          })}
        </tbody>

        {hasTemplates && (
          <tbody>
            <tr>
              <th className="price-group" colSpan={3} scope="rowgroup">
                {words.templates}
              </th>
            </tr>
            {templateRows.map(function showShop(row) {
              return <Row isOurs={false} key={row.name} row={row} />
            })}
          </tbody>
        )}
      </table>
    </div>
  )
}

function Row({ row, isOurs }: { row: PriceRow; isOurs: boolean }) {
  return (
    <tr data-ours={isOurs}>
      <th scope="row">
        {row.name}
        <small>{row.holds}</small>
      </th>
      <td>
        <a href={row.source}>{row.once}</a>
        {row.offer != null && <small>{row.offer}</small>}
        {row.onceNote != null && <small>{row.onceNote}</small>}
      </td>
      <td>
        {row.subscription == '' && (
          <span aria-label={words.noSubscriptionLabel} role="img">
            {words.noSubscription}
          </span>
        )}
        {row.subscription != '' && <a href={row.source}>{row.subscription}</a>}
        {row.subscriptionNote != null && <small>{row.subscriptionNote}</small>}
      </td>
    </tr>
  )
}
