import type { Extraction } from "./schema";

export type Listing = {
  id: string;
  address: string;
  rent: number;
  beds: number;
  baths: number;
  sqft: number;
  petPolicy: { allowed: boolean; maxWeightLbs: number; maxPets: number; fee: number; notes: string };
  parking: string;
  minIncomeMultiplier: number;
  availableFrom: string;
  leaseTerms: string;
  amenities: string[];
  faqNotes: string[];
};

export type Inquiry = {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  body: string;
  receivedAt: string;
};

export type AvailabilitySlot = {
  id: string;
  startsAt: string;
  label: string;
  shortLabel: string;
  durationMin: number;
  booked: boolean;
};

/** One listing, seeded. Every generated answer is grounded in these facts only. */
export const listing: Listing = {
  id: "marigold-3b",
  address: "1428 Marigold Court, Unit 3B, Austin, TX 78704",
  rent: 2150,
  beds: 2,
  baths: 2,
  sqft: 1040,
  petPolicy: {
    allowed: true,
    maxWeightLbs: 40,
    maxPets: 2,
    fee: 350,
    notes:
      "Cats and dogs welcome, two pets maximum, 40 lb weight limit per pet. One-time non-refundable pet fee of $350. No restricted breeds.",
  },
  parking:
    "One assigned covered space per unit, included in the rent. A second space in the gated garage is $75/month subject to availability.",
  minIncomeMultiplier: 3,
  availableFrom: "2026-09-01",
  leaseTerms: "12-month standard at $2,150/month; a 15-month lease is available at $2,095/month.",
  amenities: [
    "In-unit stacked washer/dryer",
    "Quartz counters and a gas range",
    "Private 60 sq ft balcony over the courtyard",
    "Rooftop deck with grills",
    "Fiber internet ready, up to 1 Gbps",
    "Central A/C, HVAC replaced 2024",
  ],
  faqNotes: [
    "Deposit is one month's rent. Application fee is $60 per adult over 18.",
    "Resident pays electric and internet; water, trash and pest are billed flat at $85/month.",
    "Unit 3B is on the third floor and the building has an elevator.",
    "Showings run Tuesday through Saturday; the leasing office is closed Sunday and Monday.",
  ],
};

/** ~10 seeded calendar slots. Labels are pre-formatted so server and client never disagree. */
export const availabilitySlots: AvailabilitySlot[] = [
  { id: "slot-01", startsAt: "2026-08-11T10:00:00", label: "Tue, Aug 11, 2026 · 10:00 AM", shortLabel: "Tue Aug 11 10:00 AM", durationMin: 30, booked: false },
  { id: "slot-02", startsAt: "2026-08-11T14:30:00", label: "Tue, Aug 11, 2026 · 2:30 PM", shortLabel: "Tue Aug 11 2:30 PM", durationMin: 30, booked: true },
  { id: "slot-03", startsAt: "2026-08-12T09:30:00", label: "Wed, Aug 12, 2026 · 9:30 AM", shortLabel: "Wed Aug 12 9:30 AM", durationMin: 30, booked: false },
  { id: "slot-04", startsAt: "2026-08-12T16:00:00", label: "Wed, Aug 12, 2026 · 4:00 PM", shortLabel: "Wed Aug 12 4:00 PM", durationMin: 30, booked: false },
  { id: "slot-05", startsAt: "2026-08-13T11:00:00", label: "Thu, Aug 13, 2026 · 11:00 AM", shortLabel: "Thu Aug 13 11:00 AM", durationMin: 30, booked: true },
  { id: "slot-06", startsAt: "2026-08-14T10:00:00", label: "Fri, Aug 14, 2026 · 10:00 AM", shortLabel: "Fri Aug 14 10:00 AM", durationMin: 30, booked: false },
  { id: "slot-07", startsAt: "2026-08-14T15:30:00", label: "Fri, Aug 14, 2026 · 3:30 PM", shortLabel: "Fri Aug 14 3:30 PM", durationMin: 30, booked: false },
  { id: "slot-08", startsAt: "2026-08-15T09:00:00", label: "Sat, Aug 15, 2026 · 9:00 AM", shortLabel: "Sat Aug 15 9:00 AM", durationMin: 30, booked: false },
  { id: "slot-09", startsAt: "2026-08-15T13:00:00", label: "Sat, Aug 15, 2026 · 1:00 PM", shortLabel: "Sat Aug 15 1:00 PM", durationMin: 30, booked: true },
  { id: "slot-10", startsAt: "2026-08-18T17:00:00", label: "Tue, Aug 18, 2026 · 5:00 PM", shortLabel: "Tue Aug 18 5:00 PM", durationMin: 30, booked: false },
];

export const inquiries: Inquiry[] = [
  {
    id: "inq-maria",
    from: "Maria Alvarez",
    fromEmail: "maria.alvarez.tx@gmail.com",
    subject: "2BR at Marigold Court — still available Sept 1? Parking question",
    receivedAt: "Aug 10, 2026 · 8:42 AM",
    body: `Hi there,

I saw the listing for 1428 Marigold Court Unit 3B and I'm very interested. My lease ends August 31, so I'm looking to move in on September 1 if the unit is still open.

A few things about us: it's me and my partner, two bedrooms is exactly what we need, and we don't have any pets. My base salary is $82,000 a year and my partner works too, so income shouldn't be a problem — happy to send pay stubs.

The one thing I couldn't find on the listing is parking. We have two cars. Is parking included in the rent, and is any of it covered? Street parking on that block looked tight when I drove by.

You can reach me at (512) 555-0148 or just reply here.

Thanks,
Maria Alvarez`,
  },
  {
    id: "inq-dan",
    from: "Dan Whitaker",
    fromEmail: "d.whitaker88@outlook.com",
    subject: "Looking for a 3 bedroom — we have two dogs",
    receivedAt: "Aug 10, 2026 · 9:15 AM",
    body: `Hello,

Do you have anything with 3 bedrooms in the Marigold Court building or nearby? I saw the 2 bedroom listed, but I was hoping for a third room to use as a home office.

I should also mention up front that we have two large dogs, a shepherd mix and a lab. Every place I call seems to have a different pet rule, so I'd rather ask now than waste anyone's time.

We're flexible on timing — mid September works for us.

Dan Whitaker
817-555-0233`,
  },
  {
    id: "inq-victor",
    from: "Victor Nkemelu",
    fromEmail: "vnkemelu@fastmail.com",
    subject: "Ready to move fast on the 2BR",
    receivedAt: "Aug 10, 2026 · 7:05 AM",
    body: `Good morning,

I want the 2 bedroom at Marigold Court and I can sign this week. No pets, no roommates, quiet tenant, never missed a rent payment in six years.

To be upfront: I take home about $3,200 a month from my job at the hospital. I know some places ask for three times the rent, but I have six months of savings and my sister can co-sign if that helps.

A September 15 move-in would be ideal. My phone is (737) 555-0190.

Victor Nkemelu`,
  },
  {
    id: "inq-priya",
    from: "Priya Raghunathan",
    fromEmail: "priya.raghu@protonmail.com",
    subject: "Questions about the washer/dryer and lease length",
    receivedAt: "Aug 9, 2026 · 6:31 PM",
    body: `Hi,

Two questions about Unit 3B before I schedule a tour:

1. Is the washer/dryer actually in the unit, or is it a shared laundry room? The photos weren't clear.
2. Do you offer anything longer than a 12 month lease? I'd rather sign for longer if the rent is stable.

For context: two bedrooms is right for me, I'd want to move in October 1, I have one indoor cat (9 lbs, spayed), and I make $95,000 a year as a nurse practitioner.

Best,
Priya Raghunathan
(512) 555-0177`,
  },
  {
    id: "inq-aisha",
    from: "Aisha Bello",
    fromEmail: "aisha.bello.work@gmail.com",
    subject: "Relocating from Denver — need a 2BR by August 20",
    receivedAt: "Aug 9, 2026 · 2:12 PM",
    body: `Hello,

I'm relocating to Austin for a new role and my start date is August 24, so I need to be in a place by August 20 at the latest. The 2 bedroom at Marigold Court looks like a good fit.

No pets. My new salary works out to $7,800 a month gross and I can provide the signed offer letter as proof.

Is there any chance the unit opens up earlier, or do you have another 2 bedroom available sooner? You can reach me at 720-555-0161.

Thank you,
Aisha Bello`,
  },
  {
    id: "inq-greg",
    from: "Greg Santoro",
    fromEmail: "greg.santoro@yahoo.com",
    subject: "Is Unit 3B still open? One dog",
    receivedAt: "Aug 9, 2026 · 11:40 AM",
    body: `Hi,

Checking whether Unit 3B is still on the market. Two bedrooms is what we want and we'd take a September 5 move-in.

We do have a dog — a 55 lb chocolate lab, four years old, house trained and crate trained. He is the calmest animal you will ever meet.

Income is $88,000 a year, W-2, same employer for five years. My cell is (512) 555-0122.

Greg Santoro`,
  },
  {
    id: "inq-tom",
    from: "Tom Becker",
    fromEmail: "tbecker@zoho.com",
    subject: "quick question",
    receivedAt: "Aug 9, 2026 · 10:58 PM",
    body: `is this still available? whats the rent

Tom`,
  },
];

export function getInquiry(id: string): Inquiry | undefined {
  return inquiries.find((i) => i.id === id);
}

/**
 * One pre-generated extraction per inquiry. Used verbatim when no API key is
 * configured or the live AI call fails (FR13), and as the canned response of
 * the `mock` provider in tests.
 *
 * `{{SLOTS}}` / `{{SLOTS_SHORT}}` are substituted at process time with the
 * slots that are actually still free.
 */
export const fallbackExtractions: Record<string, Extraction> = {
  "inq-maria": {
    prospect: {
      name: "Maria Alvarez",
      phone: "(512) 555-0148",
      email: "maria.alvarez.tx@gmail.com",
      moveInDate: "2026-09-01",
      bedroomsWanted: 2,
      pets: { hasPets: false, description: "No pets", maxWeightLbs: null },
      monthlyIncomeUsd: 6833,
      incomeStatedAs: "$82,000 a year base salary",
      questions: [
        "Is parking included in the rent?",
        "Is any of the parking covered, and can two cars be accommodated?",
      ],
    },
    emailDraft: {
      subject: "Re: 2BR at Marigold Court — parking and a September 1 move-in",
      body: `Hi Maria,

Thanks for reaching out about Unit 3B at 1428 Marigold Court. It is a 2 bed / 2 bath at $2,150 a month and it is available from September 1, 2026, so your timing lines up exactly.

On parking: every unit comes with one assigned covered space included in the rent, and a second space in the gated garage is $75 a month subject to availability. That covers both of your cars, and neither one has to sit on the street.

A few other details you may want before a tour: the washer/dryer is in the unit, the deposit is one month's rent, the application fee is $60 per adult, and water, trash and pest are billed flat at $85 a month.

Here are three times I can show you the unit:

{{SLOTS}}

Reply with whichever works and I'll confirm it.

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Maria - Marigold Ct 3B (2bd/2ba, $2,150) is open Sept 1. Parking: 1 covered space included, 2nd garage space $75/mo. Tour times: {{SLOTS_SHORT}}. Reply with one and I'll lock it in. - Marigold Leasing",
  },
  "inq-dan": {
    prospect: {
      name: "Dan Whitaker",
      phone: "817-555-0233",
      email: "d.whitaker88@outlook.com",
      moveInDate: "2026-09-15",
      bedroomsWanted: 3,
      pets: {
        hasPets: true,
        description: "Two large dogs — a shepherd mix and a lab; weight not stated",
        maxWeightLbs: null,
      },
      monthlyIncomeUsd: null,
      incomeStatedAs: null,
      questions: [
        "Is a 3 bedroom available in the building or nearby?",
        "What is the pet policy?",
      ],
    },
    emailDraft: {
      subject: "Re: 3 bedroom availability and the pet policy at Marigold Court",
      body: `Hi Dan,

Thanks for asking up front — that saves us both time.

Two straight answers. First, the only unit I have at Marigold Court right now is 3B, a 2 bed / 2 bath at $2,150 a month available September 1, 2026, so a mid-September move-in works if the two-bedroom layout could still suit you. Second, on pets: we allow up to two cats or dogs with a 40 lb weight limit per pet and a one-time $350 pet fee, no restricted breeds. A shepherd mix and a lab are usually over that 40 lb line, so before we go further, could you send me each dog's actual weight?

To move an application forward I would also need household income of at least $6,450 a month, which is three times the rent, with pay stubs or an offer letter as proof.

If the weights come in under the limit, here are three times I can show you the unit:

{{SLOTS}}

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Dan - only Marigold Ct 3B is open: 2bd/2ba, $2,150, Sept 1. Pet rule is 2 pets max, 40 lb limit each, $350 fee - can you send both dogs' weights? Income needs to be $6,450/mo. Tours: {{SLOTS_SHORT}}. - Marigold Leasing",
  },
  "inq-victor": {
    prospect: {
      name: "Victor Nkemelu",
      phone: "(737) 555-0190",
      email: "vnkemelu@fastmail.com",
      moveInDate: "2026-09-15",
      bedroomsWanted: 2,
      pets: { hasPets: false, description: "No pets", maxWeightLbs: null },
      monthlyIncomeUsd: 3200,
      incomeStatedAs: "about $3,200 a month take-home",
      questions: ["Can savings or a co-signer offset the income requirement?"],
    },
    emailDraft: {
      subject: "Re: The 2BR at Marigold Court — income requirement",
      body: `Hi Victor,

Thank you for being direct about your numbers, and for the offer to sign quickly.

Unit 3B rents for $2,150 a month, and the income standard for this property is three times the rent, which is $6,450 a month for the household. At $3,200 a month you would be under that on your own, so I can't move a single application forward as it stands.

You mentioned a co-signer. That is the one route that works here: a guarantor is reviewed against the same three-times standard, so a co-signer earning $6,450 a month or more would put the file back in range. Savings alone are not applied against the income test at this property.

If your sister is willing to be that guarantor, reply and I'll send you both the application — it is $60 per adult — and we can get you in for a tour the same week.

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Victor - Marigold Ct 3B is $2,150/mo and we need income of 3x rent ($6,450/mo). At $3,200/mo you'd need a co-signer who meets that same standard; savings don't count toward it. If your sister can guarantee, reply and I'll send the application. - Marigold Leasing",
  },
  "inq-priya": {
    prospect: {
      name: "Priya Raghunathan",
      phone: "(512) 555-0177",
      email: "priya.raghu@protonmail.com",
      moveInDate: "2026-10-01",
      bedroomsWanted: 2,
      pets: { hasPets: true, description: "One indoor cat, 9 lbs, spayed", maxWeightLbs: 9 },
      monthlyIncomeUsd: 7917,
      incomeStatedAs: "$95,000 a year as a nurse practitioner",
      questions: [
        "Is the washer/dryer in the unit or a shared laundry room?",
        "Is a lease longer than 12 months available?",
      ],
    },
    emailDraft: {
      subject: "Re: Washer/dryer and lease length for Unit 3B",
      body: `Hi Priya,

Both answers are yes, in your favour.

The washer/dryer is a stacked set inside Unit 3B — it is not a shared laundry room. And we do offer a longer term: the standard lease is 12 months at $2,150 a month, and a 15-month lease is available at $2,095 a month, so signing longer actually lowers your rent.

Your cat is no problem at all. The policy allows up to two pets at 40 lbs each, so a 9 lb indoor cat is comfortably within it; there is a one-time $350 pet fee.

One scheduling note: the unit is available from September 1, 2026, so an October 1 move-in is fine and we can hold it once an application is approved.

Three tour times are open:

{{SLOTS}}

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Priya - washer/dryer is in-unit at Marigold Ct 3B (not shared), and a 15-month lease is $2,095/mo vs $2,150 for 12. Your 9 lb cat is fine, $350 one-time pet fee. Tours: {{SLOTS_SHORT}}. - Marigold Leasing",
  },
  "inq-aisha": {
    prospect: {
      name: "Aisha Bello",
      phone: "720-555-0161",
      email: "aisha.bello.work@gmail.com",
      moveInDate: "2026-08-20",
      bedroomsWanted: 2,
      pets: { hasPets: false, description: "No pets", maxWeightLbs: null },
      monthlyIncomeUsd: 7800,
      incomeStatedAs: "$7,800 a month gross from a new role",
      questions: [
        "Can the unit be available before August 20?",
        "Is another 2 bedroom available sooner?",
      ],
    },
    emailDraft: {
      subject: "Re: 2BR by August 20 — availability at Marigold Court",
      body: `Hi Aisha,

Congratulations on the move, and thanks for giving me your real deadline up front.

The honest answer on timing: Unit 3B is available from September 1, 2026 and I cannot release it before that date, so it misses your August 20 target by about ten days. Your income is not the issue — $7,800 a month clears the $6,450 minimum, which is three times the $2,150 rent — this is purely a calendar problem.

Two things I can do. I can tour you now and hold 3B for a September 1 start if you can bridge the gap for a week and a half, or I can flag you the moment a comparable two-bedroom frees up sooner. Tell me which you prefer and I'll act on it today.

Tour times that are open this week:

{{SLOTS}}

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Aisha - Marigold Ct 3B (2bd/2ba, $2,150) can't open before Sept 1, so it misses your Aug 20 date. Your $7,800/mo clears our $6,450 minimum. Want me to hold it for Sept 1 or flag an earlier 2BR? Tours: {{SLOTS_SHORT}}. - Marigold Leasing",
  },
  "inq-greg": {
    prospect: {
      name: "Greg Santoro",
      phone: "(512) 555-0122",
      email: "greg.santoro@yahoo.com",
      moveInDate: "2026-09-05",
      bedroomsWanted: 2,
      pets: { hasPets: true, description: "One chocolate lab, 55 lbs, four years old", maxWeightLbs: 55 },
      monthlyIncomeUsd: 7333,
      incomeStatedAs: "$88,000 a year, W-2",
      questions: ["Is Unit 3B still available?"],
    },
    emailDraft: {
      subject: "Re: Unit 3B availability — pet weight limit",
      body: `Hi Greg,

Unit 3B is still available: 2 bed / 2 bath, $2,150 a month, open from September 1, 2026, so your September 5 date works and your income clears our $6,450 a month standard with room to spare.

The one thing that does not clear is the dog. This property caps pets at 40 lbs each, and a 55 lb lab is over that limit — I can't make an exception on weight, so I don't want you to spend $60 on an application that will be declined for it. That is the whole obstacle; nothing else in your file is a concern.

If anything changes on the pet side, or if you'd like me to keep an eye out for a sister property with a higher weight limit, reply and I'll put you on that list.

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Greg - Marigold Ct 3B is still open (2bd/2ba, $2,150, Sept 1) and your income clears our $6,450/mo standard. The blocker is the pet limit: 40 lbs per pet, and your lab is 55. Want me to watch for a property with a higher limit? - Marigold Leasing",
  },
  "inq-tom": {
    prospect: {
      name: "Tom Becker",
      phone: null,
      email: "tbecker@zoho.com",
      moveInDate: null,
      bedroomsWanted: null,
      pets: { hasPets: null, description: null, maxWeightLbs: null },
      monthlyIncomeUsd: null,
      incomeStatedAs: null,
      questions: ["Is the unit still available?", "What is the rent?"],
    },
    emailDraft: {
      subject: "Re: Unit 3B — still available, and here are the numbers",
      body: `Hi Tom,

Yes, it's available. Unit 3B at 1428 Marigold Court is a 2 bed / 2 bath, 1,040 sq ft, at $2,150 a month on a 12-month lease, open from September 1, 2026. A 15-month term is $2,095 a month.

The rest of the numbers, so nothing surprises you: deposit is one month's rent, application fee is $60 per adult, and water, trash and pest are billed flat at $85 a month on top of rent. One covered parking space is included.

To check whether it's a fit I need four things from you: your target move-in date, how many bedrooms you need, whether you have pets, and your monthly income — we look for three times the rent, so $6,450 a month.

Send those over and I'll hold one of these tour times for you:

{{SLOTS}}

Best,
Leasing Team — Marigold Court`,
    },
    smsDraft:
      "Hi Tom - yes, Marigold Ct 3B is available: 2bd/2ba, $2,150/mo, open Sept 1. To check fit I need your move-in date, bedrooms, pets, and monthly income (we look for $6,450). Tours: {{SLOTS_SHORT}}. - Marigold Leasing",
  },
};
