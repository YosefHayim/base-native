export const buyRules = [
  '.buy{display:grid;justify-items:start;gap:10px;width:100%}',
  // A key with a side you can see, which goes down under the finger.
  '.buy .buy-key{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;max-width:340px;height:64px;padding:0 28px;border-radius:16px;font-family:var(--site-font);background:linear-gradient(#5ff0ac,#2fc981);color:#06210f;font-size:18px;font-weight:600;text-decoration:none;box-shadow:inset 0 1px 0 #ffffff99,0 6px 0 #15734a,0 18px 30px -14px #000a;transform:translateY(0);transition:transform .08s,box-shadow .08s}',
  '.buy .buy-key:hover{background:linear-gradient(#74f5b9,#3bd68e)}',
  '.buy .buy-key:active,.buy .buy-key[aria-busy=true]{transform:translateY(5px);box-shadow:inset 0 1px 0 #ffffff99,0 1px 0 #15734a,0 8px 16px -12px #000a}',
  '.buy .buy-key:focus-visible{outline:3px solid var(--tm-foreground);outline-offset:4px}',
  // The room is kept, so nothing below moves when a message appears.
  '.buy .buy-state{min-height:40px;margin:6px 0 0;font-size:14px;line-height:20px}',
  '.buy .buy-state a{margin-inline-start:4px;color:inherit;text-decoration:underline;text-underline-offset:3px}',
  '@media (prefers-reduced-motion: reduce){.buy .buy-key{transition:none}}',
  // Beside a price in the color of the visitor's client, the key wears it too.
  '#pricing-price .buy .buy-key{background:var(--ink);color:var(--tm-background);box-shadow:inset 0 1px 0 #ffffff55,0 6px 0 color-mix(in oklab,var(--ink) 60%,black),0 18px 30px -14px #000a}',
  '#pricing-price .buy .buy-key:hover{filter:brightness(1.08)}',
  '#pricing-price .buy .buy-key:active,#pricing-price .buy .buy-key[aria-busy=true]{box-shadow:inset 0 1px 0 #ffffff55,0 1px 0 color-mix(in oklab,var(--ink) 60%,black),0 8px 16px -12px #000a}',
].join('')
