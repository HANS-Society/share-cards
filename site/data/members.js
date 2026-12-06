// Six invented members, one for each state a share card must show (SPEC.md B3). Data only; no task changes this file.
// Their passports are the passport card's six; what each built, checked and ranked is invented too.

export const members = [
  {
    name: 'ada', hansian: '0003', image: '/hansians/previews/0003-50bc662af2b3.webp', level: 3,
    residency: 'permanent', status: 'founder', testNetwork: false,
    badges: [{ id: 'factory-top-3', tier: 1 }, { id: 'top-marks', tier: 3 }, { id: 'builder', tier: 2 }],
    payout: { title: 'Passport card', role: 'built', grade: 98, ubai: 24500 },
    rank: { board: 'factory', place: 1 },
  },
  {
    name: 'kenji_m', hansian: '0001', image: '/hansians/previews/0001-483112d39e25.webp', level: 3,
    residency: 'temp', status: 'resident', testNetwork: false,
    badges: [{ id: 'bug-hunter', tier: 2 }, { id: 'first-bug', tier: 0 }],
    payout: { title: 'Profile facts', role: 'checked', grade: 98, ubai: 3150 },
    rank: { board: 'society', place: 3 },
  },
  {
    name: 'mira', hansian: '0089', image: '/hansians/previews/0089-246a4990ae93.webp', level: 1,
    residency: 'visitor', status: 'visitor', testNetwork: false,
    badges: [{ id: 'first-task', tier: 0 }],
    payout: null,
    rank: null,
  },
  {
    name: 'otto99', hansian: null, image: null, level: 0,
    residency: 'visitor', status: 'visitor', testNetwork: true,
    badges: [],
    payout: null,
    rank: null,
  },
  {
    name: 'a_very_long_name_020', hansian: '0420', image: null, level: 2,
    residency: 'permanent', status: 'citizen', testNetwork: false,
    badges: [
      { id: 'society-top-3', tier: 1 }, { id: 'top-marks', tier: 3 }, { id: 'builder', tier: 2 },
      { id: 'bug-hunter', tier: 1 }, { id: 'guardian', tier: 2 }, { id: 'on-a-roll', tier: 3 },
      { id: 'factory-top-3', tier: 2 }, { id: 'hub-voice', tier: 1 }, { id: 'all-rounder', tier: 0 },
      { id: 'pioneer', tier: 0 }, { id: 'first-bug', tier: 0 }, { id: 'first-task', tier: 0 },
    ],
    payout: { title: 'Exact amounts: every payout to the last UBAI', role: 'built', grade: 100, ubai: 1000000 },
    rank: { board: 'society', place: 2 },
  },
  {
    name: 'zed', hansian: null, image: null, level: 2,
    residency: 'permanent', status: 'resident', testNetwork: false,
    badges: [
      { id: 'on-a-roll', tier: 2 }, { id: 'pioneer', tier: 0 },
      { id: 'first-task', tier: 0 }, { id: 'hub-voice', tier: 1 },
    ],
    payout: { title: 'Rank board', role: 'checked', grade: 99, ubai: 860 },
    rank: { board: 'factory', place: 57 },
  },
];
