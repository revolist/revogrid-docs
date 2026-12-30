import { mount } from './starter';

const unmount = mount(document.querySelector<HTMLElement>('#app')!);
if (import.meta.hot) import.meta.hot.dispose(unmount);
