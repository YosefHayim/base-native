const HAIRLINE = '1px solid var(--docs-hairline)'

// The page around the table says how our own row looks, with --price-ours and
// --price-ours-text.
export const priceRules = `
.price-table{width:100%;max-width:880px;margin-inline:auto}
.price-table>p{max-width:640px;margin:12px auto 0;color:var(--tm-mutedForeground);font-size:16px;line-height:24px;text-align:center;text-wrap:balance}
.price-table table{width:100%;margin-top:32px;border-collapse:collapse;font-size:16px;line-height:24px;table-layout:fixed}
.price-table :is(th,td){box-sizing:border-box;padding:14px 16px;border-bottom:${HAIRLINE};font-weight:400;text-align:start;text-wrap:balance;vertical-align:top;overflow-wrap:break-word}
.price-table :is(th,td):first-child{width:44%}
.price-table :is(th,td):nth-child(2){width:28%}
.price-table thead th{color:var(--tm-mutedForeground);font-size:14px}
.price-table tbody th{font-weight:500}
.price-table td{font-variant-numeric:tabular-nums}
.price-table small{display:block;color:var(--tm-mutedForeground);font-size:14px;font-weight:400;line-height:20px}
/* From right to left, "$99 a year" would begin with its last word. */
.price-table a{color:inherit;direction:ltr;text-decoration:underline 1px color-mix(in srgb,currentColor 40%,transparent);text-underline-offset:4px;unicode-bidi:isolate}
.price-table a:hover{text-decoration-color:currentColor}
/* The usual ring of the keyboard can't be seen on the color of our own row. */
.price-table tr[data-ours=true]{--tm-focusRing:var(--price-ours-text)}
.price-table tr[data-ours=true]>*{border-color:transparent;background:var(--price-ours);color:var(--price-ours-text)}
.price-table tr[data-ours=true] small{color:inherit;opacity:.85}
.price-table tr[data-ours=true]>:first-child{border-start-start-radius:14px;border-end-start-radius:14px}
.price-table tr[data-ours=true]>:last-child{border-start-end-radius:14px;border-end-end-radius:14px}
.price-table tbody .price-group{padding-top:40px;color:var(--tm-mutedForeground);font-size:14px;font-weight:400}

@media (width < 720px){
.price-table table{font-size:15px;line-height:22px}
.price-table :is(th,td){padding:12px 8px}
.price-table :is(th,td):first-child{width:40%}
.price-table :is(th,td):nth-child(2){width:28%}
.price-table small{font-size:13px;line-height:18px}
}
`
