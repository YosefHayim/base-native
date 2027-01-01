import { useWindowDimensions } from 'react-native'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'

import { PRICES_ID, priceList } from '@/compare/price-list'
import { legalFacts } from '@/legal/facts'

import otherPrices from './other-prices.json'
import words from './words.json'

const { elsewhere } = words.access
const { columns } = elsewhere
const { products, ours } = otherPrices
const comparedRows = [...priceList.libraryRows, ...priceList.templateRows]

// Below this width six columns don't fit, so the facts stand under each other.
const NARROWEST_FULL_TABLE = 1100
const NAMES_WIDTH = 124
const SIDE_ROOM = 56
const WIDEST_PAGE = 1040

interface PriceRow {
  name: string
  logo: string
  link: string
  price: string
  pays: string
  holds: string
  later: string
  openSource: string
  isOurs: boolean
}

// Other people's prices beside ours, ours last. Nothing shows while the list is
// empty.
export function OtherPrices() {
  const { width } = useWindowDimensions()

  if (products.length == 0) {
    return null
  }

  const otherRows = products.map(function readRow(product) {
    const compared = findComparedRow(product.library)

    return {
      ...product,
      price: compared.once,
      link: compared.source,
      isOurs: false,
    }
  })
  const ourRow = {
    ...ours,
    name: elsewhere.ours,
    link: '/pricing',
    price: legalFacts.launchPrice,
    isOurs: true,
  }
  const rows = [...otherRows, ourRow]
  const checkedLine = elsewhere.line.replace('{date}', priceList.checkedOn)

  return (
    <div id="front-other-prices">
      <h3>{elsewhere.title}</h3>
      <p>{checkedLine}</p>

      <div id="front-price-table">
        {width >= NARROWEST_FULL_TABLE && <FullTable rows={rows} />}
        {width < NARROWEST_FULL_TABLE && (
          <NarrowTable
            factsWidth={Math.min(width, WIDEST_PAGE) - SIDE_ROOM - NAMES_WIDTH}
            rows={rows}
          />
        )}
      </div>

      <a href={`/compare#${PRICES_ID}`} id="front-more-prices">
        {elsewhere.more}
      </a>
    </div>
  )
}

// The front page shows the same prices as Compare, so it takes them from there.
function findComparedRow(libraryName: string) {
  const comparedRow = comparedRows.find(function isThisLibrary({ name }) {
    return name == libraryName
  })

  if (comparedRow == null) {
    throw new Error(`library-prices.json has no price of ${libraryName}`)
  }

  return comparedRow
}

function FullTable({ rows }: { rows: PriceRow[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead style={widths.name}>{columns.name}</TableHead>
          <TableHead style={widths.price}>{columns.price}</TableHead>
          <TableHead style={widths.pays}>{columns.pays}</TableHead>
          <TableHead style={widths.holds}>{columns.holds}</TableHead>
          <TableHead style={widths.later}>{columns.later}</TableHead>
          <TableHead style={widths.openSource}>{columns.openSource}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(function showRow(row) {
          return (
            <TableRow key={row.name} selected={row.isOurs}>
              <TableCell style={widths.name}>
                <Brand row={row} />
              </TableCell>
              <TableCell style={widths.price}>
                <b>{row.price}</b>
              </TableCell>
              <TableCell style={widths.pays}>{row.pays}</TableCell>
              <TableCell style={widths.holds}>{row.holds}</TableCell>
              <TableCell style={widths.later}>{row.later}</TableCell>
              <TableCell style={widths.openSource}>{row.openSource}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function NarrowTable({
  rows,
  factsWidth,
}: {
  rows: PriceRow[]
  factsWidth: number
}) {
  const facts = { width: factsWidth }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead style={widths.narrowName}>{columns.name}</TableHead>
          <TableHead style={facts}>{columns.holds}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(function showRow(row) {
          return (
            <TableRow key={row.name} selected={row.isOurs}>
              <TableCell style={widths.narrowName}>
                <div className="front-price-name">
                  <Brand row={row} />
                  <b>{row.price}</b>
                </div>
              </TableCell>
              <TableCell style={facts}>
                <dl className="front-price-facts">
                  <dd>{row.holds}</dd>
                  <dt>{columns.pays}</dt>
                  <dd>{row.pays}</dd>
                  <dt>{columns.later}</dt>
                  <dd>{row.later}</dd>
                  <dt>{columns.openSource}</dt>
                  <dd>{row.openSource}</dd>
                </dl>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function Brand({ row }: { row: PriceRow }) {
  return (
    <a
      className="front-price-brand"
      href={row.link}
      {...(row.isOurs == false && { rel: 'noreferrer', target: '_blank' })}
    >
      {/* Far below the first window. Without this, a browser loads them before
          the scripts that make the page answer. */}
      <img alt="" height={28} loading="lazy" src={row.logo} width={28} />
      <span>{row.name}</span>
    </a>
  )
}

const widths = {
  name: { width: 228 },
  price: { width: 92 },
  pays: { width: 166 },
  holds: { width: 206 },
  later: { width: 166 },
  openSource: { width: 136 },
  narrowName: { width: NAMES_WIDTH },
}
