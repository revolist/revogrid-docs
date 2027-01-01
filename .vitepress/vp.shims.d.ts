import { DefaultTheme } from 'vitepress';
export type { DefaultTheme };
declare module 'vitepress' {
    namespace DefaultTheme {
        export interface Footer {
            message?: string
            items?: {
                links?: {
                    link?: string
                    text?: string
                }[]
            }[] | undefined
        }
    }
}

declare module 'vue' {
    interface GlobalComponents {
        ClientOnly: import('vue').DefineComponent
    }

    interface GlobalDirectives {
        vLoading: typeof import('element-plus')['ElLoadingDirective']
    }
}
