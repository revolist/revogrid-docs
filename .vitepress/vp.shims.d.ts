import { DefaultTheme } from 'vitepress'
export type { DefaultTheme }
declare module 'vitepress' {
  namespace DefaultTheme {
    export interface Footer {
      message?: string
      items?: {
        title: string
        links: { text: string; link?: string }[]
      }[]
    }
  }
}
