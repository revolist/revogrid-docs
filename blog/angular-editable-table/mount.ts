import '@angular/compiler';
import { createApplication } from '@angular/platform-browser';
import { StockEditor } from './stock-editor';

export async function mount(host: HTMLElement) {
  const app = await createApplication();
  try {
    app.bootstrap(StockEditor, host);
    return () => app.destroy();
  } catch (error) {
    app.destroy();
    throw error;
  }
}
