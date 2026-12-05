export interface FilmProject {
  id: string
  name: string
  owner: string
  portrait: string
  status: string
  progress: number
  budget: number
  color: string
  start: number
  duration: number
  day: number
  hour: number
  hours: number
}

export const rows: FilmProject[]
export const groups: {
  status: string
  color: string
  members: FilmProject[]
  budget: number
  progress: number
}[]
export const total: number
export const average: number
