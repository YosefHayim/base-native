const MOVE = 'cubic-bezier(.2,.85,.2,1)'
const HAIRLINE =
  '1px solid color-mix(in oklab,var(--tm-foreground) 11%,transparent)'
const LIFT = '0 30px 60px -40px rgb(0 0 0/.35)'

export const pricingStyleSheet = `
#pricing-page{color:var(--tm-foreground);font-family:var(--site-font);background:var(--docs-page);overflow-x:clip}
#pricing-page *{box-sizing:border-box}
#pricing-page h1,#pricing-page h2,#pricing-page h3,#pricing-page p,#pricing-page figure,#pricing-page ul,#pricing-page dl,#pricing-page dd{margin:0;padding:0}
#pricing-page h2{font-size:clamp(30px,3.4vw,46px);font-weight:600;letter-spacing:-.04em;line-height:1.08;text-wrap:balance}
#pricing-page header p{margin-top:10px;color:var(--tm-mutedForeground);font-size:18px;line-height:27px;text-wrap:pretty}
#pricing-page button{font-family:inherit;cursor:pointer}
#pricing-page button:focus-visible{outline:2px solid var(--tm-focusRing);outline-offset:2px}
#pricing-claim,#pricing-shelf,#pricing-booking,#pricing-pieces,#pricing-buy,#pricing-questions{width:100%;max-width:1360px;margin-inline:auto;padding-inline:40px}

#pricing-claim{display:flex;align-items:flex-end;justify-content:space-between;gap:32px;padding-top:92px}
#pricing-claim h1{font-size:clamp(34px,4.4vw,58px);font-weight:600;letter-spacing:-.045em;line-height:1.04;text-wrap:balance}
#pricing-claim p{max-width:640px}
#pricing-claim>button{display:flex;flex:none;align-items:center;justify-content:center;gap:10px;height:52px;padding:0 24px;border:0;border-radius:14px;background:var(--tm-foreground);color:var(--tm-background);font-size:16px;font-weight:600}
#pricing-claim>.buy{width:auto;flex:none}

.film{position:relative;overflow:hidden;border:${HAIRLINE};border-radius:16px;background:var(--tm-accent);aspect-ratio:16/10;box-shadow:${LIFT}}
.film[data-shape=phone]{border-radius:36px;aspect-ratio:390/844;border-width:7px;border-color:#15171a}
.film img,.film video,.film iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;object-fit:cover}

#pricing-shelf{padding-top:24px}
#pricing-shelf>header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:4px 16px;margin-bottom:14px}
#pricing-shelf>header h2{font-size:22px;letter-spacing:-.02em}
#pricing-page #pricing-shelf>header p{margin:0;font-size:16px}
#pricing-shelf-room{display:grid;grid-template-columns:196px minmax(0,1fr) 196px;grid-template-areas:'before stage after';align-items:start;gap:28px}
#pricing-shelf-stage{grid-area:stage;width:100%;max-width:max(560px,calc((100svh - 390px)*1.6));justify-self:center}
#pricing-shelf-stage figcaption{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:52px;padding-top:8px}
#pricing-shelf-stage figcaption b{margin-inline-end:8px;font-weight:600}
#pricing-shelf-stage figcaption span{color:var(--tm-mutedForeground)}
#pricing-shelf-stage figcaption button{display:flex;flex:none;align-items:center;justify-content:center;width:44px;height:44px;border:${HAIRLINE};border-radius:12px;background:none}
.shelf-side{display:grid;gap:20px}
.shelf-side[data-side=before]{grid-area:before}
.shelf-side[data-side=after]{grid-area:after}
#pricing-page .shelf-side h3{margin-bottom:6px;padding-inline:12px;color:var(--tm-mutedForeground);font-size:13px;font-weight:500;line-height:20px}
.shelf-side ul{list-style:none}
.shelf-side button{position:relative;width:100%;min-height:32px;padding:5px 12px;border:0;border-radius:9px;background:none;color:var(--tm-foreground);font-size:15px;line-height:20px;text-align:start;transition:background .2s ${MOVE}}
.shelf-side button:hover{background:var(--tm-accent)}
.shelf-side button[aria-pressed=true]{background:var(--tm-foreground);color:var(--tm-background);font-weight:500}

#pricing-booking{padding-top:132px}
#pricing-booking>header,#pricing-pieces>header{max-width:660px}
#pricing-booking{--olive:#3f6b4c}
#pricing-phones{display:grid;grid-template-columns:repeat(3,minmax(0,290px));justify-content:space-between;align-items:start;margin-top:48px;padding:48px 56px 40px;border-radius:32px;background:color-mix(in oklab,var(--olive) 13%,var(--tm-background))}
#pricing-phones figure:nth-child(2){margin-top:56px}
#pricing-phones figure:nth-child(3){margin-top:112px}
#pricing-page figcaption h3{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:600;letter-spacing:-.015em;line-height:26px}
#pricing-phones figcaption,#pricing-bench figcaption{padding-top:14px}
#pricing-phones figcaption p,#pricing-bench figcaption p{margin-top:2px;color:var(--tm-mutedForeground);font-size:15px;line-height:22px;text-wrap:pretty}

#pricing-pieces{padding-top:132px}
#pricing-bench{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));align-items:end;gap:40px 24px;margin-top:40px}
#pricing-bench figure{grid-column:span 4}
#pricing-bench [data-piece=window-blind],#pricing-bench [data-piece=face-maker]{grid-column:span 7}
#pricing-bench [data-piece=card-drawer],#pricing-bench [data-piece=cassette-player]{grid-column:span 5}
#pricing-bench [data-piece=living-buttons],#pricing-bench [data-piece=materials]{grid-column:span 6}
#pricing-bench [data-piece=switch-wall]{grid-column:3/span 8;margin-top:24px}
#pricing-bench figcaption span{padding:1px 9px;border:${HAIRLINE};border-radius:99px;font-size:12px;font-weight:600;line-height:18px}

#pricing-buy{display:grid;grid-template-columns:minmax(0,1fr) 420px;align-items:start;gap:80px;max-width:1160px;padding-top:144px}
#pricing-holds dl{margin-top:28px}
#pricing-holds dl>div{display:flex;justify-content:space-between;gap:24px;padding:15px 0;border-bottom:${HAIRLINE};font-size:17px;line-height:25px}
#pricing-holds dd{flex:none;font-variant-numeric:tabular-nums;font-weight:600}
#pricing-holds dl>div:last-child{color:var(--tm-mutedForeground)}
#pricing-holds>p{margin-top:16px;color:var(--tm-mutedForeground);font-size:15px;line-height:22px}
#pricing-price{scroll-margin-top:88px;padding:32px;border-radius:24px;background:var(--tm-background);box-shadow:0 0 0 ${'1px'} color-mix(in oklab,var(--tm-foreground) 9%,transparent),${LIFT}}
#pricing-amount{display:flex;align-items:baseline;gap:12px}
#pricing-amount span{font-size:76px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.06em;line-height:1}
#pricing-amount b{font-size:18px;font-weight:600}
#pricing-price>p{margin-top:12px;color:var(--tm-mutedForeground);font-size:14px;line-height:20px}
#pricing-price #pricing-who{color:var(--tm-foreground);font-size:15px;font-weight:600}
#pricing-price #pricing-later{margin-bottom:22px;color:var(--tm-foreground);font-size:15px}
#pricing-legal{margin-top:18px}
#pricing-questions{max-width:860px;padding-top:144px;padding-bottom:96px}
#pricing-questions>div{margin-top:28px}

@media (max-width: 1099px){
#pricing-shelf-room{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:'stage stage' 'before after';gap:20px 24px}
#pricing-shelf-stage{max-width:none;position:sticky;top:60px;z-index:2;background:var(--docs-page)}
.shelf-side{align-content:start}
.shelf-side button{min-height:44px}
#pricing-phones{gap:20px;grid-template-columns:repeat(3,minmax(0,1fr));padding:28px 20px}
#pricing-buy{grid-template-columns:minmax(0,1fr);gap:40px;max-width:680px}
}

@media (max-width: 700px){
#pricing-claim,#pricing-shelf,#pricing-booking,#pricing-pieces,#pricing-buy,#pricing-questions{padding-inline:18px}
#pricing-claim{display:grid;gap:20px;padding-top:84px}
#pricing-claim>button,#pricing-claim>.buy{width:100%}
.film[data-shape=screen]{aspect-ratio:390/560;width:auto;height:min(560px,56svh);margin-inline:auto}
#pricing-shelf>header{justify-content:flex-start}
#pricing-shelf-room{column-gap:10px}
#pricing-shelf-stage .film{height:min(560px,48svh)}
#pricing-shelf-stage .film img,#pricing-shelf-stage .film video{object-position:top}
#pricing-shelf-stage figcaption span{display:block;font-size:13px;line-height:18px}
#pricing-shelf-stage figcaption p{min-height:40px}
.shelf-side button{font-size:14px}
#pricing-booking,#pricing-pieces{padding-top:88px}
#pricing-phones{grid-template-columns:minmax(0,270px);justify-content:center;gap:40px;margin-inline:-6px}
#pricing-page #pricing-phones figure{margin-top:0}
#pricing-bench{gap:32px}
#pricing-page #pricing-bench figure{grid-column:1/-1;margin-top:0}
#pricing-buy{padding-top:96px}
#pricing-price{padding:22px}
#pricing-amount span{font-size:64px}
#pricing-questions{padding-top:88px}
}

@media (prefers-reduced-motion: reduce){
#pricing-shelf-stage figcaption button{display:none}
}
`
