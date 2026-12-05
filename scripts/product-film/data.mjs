const projects = [
  ['COM', 'Commerce API', 'Alex Morgan', 'noah', 'In progress', 64, 180, '#795dee', 0, 15, 0, 9, 2],
  ['MOB', 'Mobile app', 'Maya Chen', 'maya', 'In progress', 48, 120, '#ee7b45', 15, 18, 1, 9.5, 2],
  [
    'DAT',
    'Data platform',
    'Jordan Lee',
    'leo',
    'Complete',
    100,
    240,
    '#258ee9',
    4,
    11,
    1,
    10.5,
    2.5,
  ],
  [
    'CPT',
    'Customer portal',
    'Sam Rivera',
    'sophia',
    'In progress',
    35,
    150,
    '#d255b6',
    19,
    13,
    2,
    10,
    2,
  ],
  ['DSY', 'Design system', 'Nina Patel', 'nina', 'Review', 85, 80, '#10a797', 1, 9, 4, 9, 2],
  ['RSH', 'Research', 'Elias Novak', 'liam', 'Complete', 100, 100, '#eab342', 10, 11, 0, 13, 2],
]

export const rows = projects.map(
  ([
    id,
    name,
    owner,
    portrait,
    status,
    progress,
    budget,
    color,
    start,
    duration,
    day,
    hour,
    hours,
  ]) => ({
    id,
    name,
    owner,
    portrait,
    status,
    progress,
    budget,
    color,
    start,
    duration,
    day,
    hour,
    hours,
  }),
)

export const groups = [
  ['In progress', '#508fea'],
  ['Review', '#9366dc'],
  ['Complete', '#29ac87'],
].map(([status, color]) => {
  const members = rows.filter(row => row.status === status)
  return {
    status,
    color,
    members,
    budget: members.reduce((sum, row) => sum + row.budget, 0),
    progress: Math.round(members.reduce((sum, row) => sum + row.progress, 0) / members.length),
  }
})

export const total = rows.reduce((sum, row) => sum + row.budget, 0)
export const average = Math.round(rows.reduce((sum, row) => sum + row.progress, 0) / rows.length)
