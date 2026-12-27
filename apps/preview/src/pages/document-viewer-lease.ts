export interface LeasePart {
  kind: 'title' | 'party' | 'fact' | 'heading' | 'text' | 'signatures'
  words: string
  // What a fact is about, such as the rent.
  name?: string
}

// An invented lease between invented people. It is not legal advice.
export const leaseParts: readonly LeasePart[] = [
  { kind: 'title', words: 'Lease of a workshop' },
  {
    kind: 'party',
    words:
      'made in Lisbon on 11 January 2027 between Casa Alecrim, Lda., the owner of the building, called the Landlord, and Lina Duarte, a potter, called the Tenant.',
  },
  { kind: 'fact', name: 'Premises', words: 'Studio 4, Rua do Alecrim 18' },
  { kind: 'fact', name: 'Term', words: '1 February 2027 to 31 January 2030' },
  { kind: 'fact', name: 'Rent', words: '€ 860 a month' },
  { kind: 'fact', name: 'Deposit', words: '€ 1,720' },
  { kind: 'heading', words: '1. The premises' },
  {
    kind: 'text',
    words:
      'The Landlord lets to the Tenant the ground floor room known as Studio 4, with its store, its water point and its own door to the yard. The room measures 48 square metres. A plan signed by both sides is kept with this lease.',
  },
  {
    kind: 'text',
    words:
      'The Tenant may use the yard for deliveries between 8:00 and 19:00, together with the other studios. Nothing may be stored there overnight.',
  },
  { kind: 'heading', words: '2. Use' },
  {
    kind: 'text',
    words:
      'The premises are let as a pottery workshop, with classes for up to eight people at a time. Any other use needs the written consent of the Landlord, which is not refused without a good reason.',
  },
  { kind: 'heading', words: '3. Term' },
  {
    kind: 'text',
    words:
      'The lease begins on 1 February 2027 and runs for three years. It is then renewed for one year at a time, unless one side writes to the other at least 90 days before the end.',
  },
  { kind: 'heading', words: '4. Rent' },
  {
    kind: 'text',
    words:
      'The rent is € 860 a month, paid by bank transfer on or before the fifth day of each month. The first rent is due on 5 February 2027. The rent includes water for the workshop but not electricity, which has its own meter.',
  },
  {
    kind: 'text',
    words:
      'The rent may change once a year, on 1 February, by no more than the rate published for that year by the national statistics office. The Landlord writes to the Tenant 30 days before. If the rent is more than ten days late, the Landlord may ask for a fee of 2% of the amount that is late.',
  },
  { kind: 'heading', words: '5. Deposit' },
  {
    kind: 'text',
    words:
      'The Tenant pays a deposit of € 1,720, two months of rent, when this lease is signed. The Landlord keeps the deposit in a separate account and may not use it for the running of the building.',
  },
  {
    kind: 'text',
    words:
      'The deposit is paid back within 30 days after the keys are returned. The Landlord may keep only the part that is needed for unpaid rent or for damage beyond ordinary wear, and sends the Tenant a list with the cost of each item. The deposit is not the last month of rent.',
  },
  { kind: 'heading', words: '6. The kiln' },
  {
    kind: 'text',
    words:
      'The Tenant may install one electric kiln of up to 12 kW. It is connected by a certified electrician, stands at least 50 centimetres from every wall and is fired only while somebody is in the building. The Tenant has it checked once a year and keeps the reports for three years.',
  },
  {
    kind: 'text',
    words:
      'Clay and glaze must not reach the drains. The Tenant fits a trap under the sink before the first class and empties it as often as needed.',
  },
  { kind: 'heading', words: '7. Repairs' },
  {
    kind: 'text',
    words:
      'The Landlord looks after the roof, the outside walls, the main pipes and the shared yard. The Tenant looks after the inside of the premises, the door locks and everything the Tenant has installed.',
  },
  {
    kind: 'text',
    words:
      'Whoever sees damage tells the other side at once. If a repair that belongs to the Landlord is not begun within 14 days, the Tenant may have it done and take the cost off the rent, after sending two offers.',
  },
  { kind: 'heading', words: '8. Changes to the room' },
  {
    kind: 'text',
    words:
      'Shelves, a sink and lighting may be added without asking. Walls, floors and windows may only be changed with written consent. At the end of the lease the Tenant may take along what can be removed without damage.',
  },
  { kind: 'heading', words: '9. Insurance' },
  {
    kind: 'text',
    words:
      'The Landlord insures the building against fire, water and storm. The Tenant insures the contents of the workshop, and the classes, for at least € 250,000 for each event, and shows the policy once a year.',
  },
  { kind: 'heading', words: '10. Visits' },
  {
    kind: 'text',
    words:
      'The Landlord may visit the premises to check their condition, not more than twice a year and after writing two days before. In an emergency, such as a leak or a fire, no notice is needed.',
  },
  { kind: 'heading', words: '11. Subletting' },
  {
    kind: 'text',
    words:
      'The Tenant may share the workshop with up to two other potters and stays responsible for the rent, the deposit and the care of the room. Letting the whole room to somebody else needs written consent.',
  },
  { kind: 'heading', words: '12. Ending early' },
  {
    kind: 'text',
    words:
      'After the first twelve months the Tenant may end the lease at any time with 120 days of notice. The Landlord may end it early only if the rent is more than two months late, or if the premises are used in a way this lease does not allow and the Tenant has not changed this within 30 days of a written warning.',
  },
  { kind: 'heading', words: '13. Handing back' },
  {
    kind: 'text',
    words:
      'On the last day both sides walk through the premises together and write down their condition, with the meter readings. The Tenant returns all three sets of keys. The time for paying back the deposit starts on this day.',
  },
  { kind: 'heading', words: '14. Letters and disputes' },
  {
    kind: 'text',
    words:
      'Letters under this lease may be sent by email to the addresses below and count from the next working day. If the two sides disagree, they first meet once with a mediator, and share that cost. After that the courts of Lisbon decide.',
  },
  {
    kind: 'text',
    words:
      'This lease is made in two copies, one for each side. Changes are only valid in writing, with both signatures.',
  },
  { kind: 'signatures', words: 'Lisbon, 11 January 2027' },
]
