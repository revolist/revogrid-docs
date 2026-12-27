import { Component, computed, signal } from '@angular/core';
import { RevoGrid, type ColumnRegular } from '@revolist/angular-datagrid';
import { drafts, initial, validate } from './stock';

@Component({
  selector: 'stock-editor',
  standalone: true,
  imports: [RevoGrid],
  template: `
    <div class="tools">
      <strong>Restock levels</strong>
      <button (click)="setMinimum('35')">Try invalid edit</button>
      <button (click)="setMinimum('18')">Fix minimum</button>
    </div>
    <revo-grid
      [columns]="columns"
      [source]="rows()"
      [stretch]="true"
      [rowSize]="36"
      [applyOnClose]="true"
      (afteredit)="review()"
    />
    <div aria-live="polite">
      @for (error of result().errors; track error) {
        <div class="issue">{{ error }}</div>
      } @empty {
        {{ notice() }}
      }
    </div>
    <div class="tools">
      <button
        class="primary"
        [disabled]="!dirty() || !result().values"
        (click)="apply()"
      >
        Apply changes
      </button>
      <button [disabled]="!dirty()" (click)="discard()">Discard</button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 14px;
      font:
        14px/1.5 system-ui,
        sans-serif;
    }
    revo-grid {
      min-height: 0;
      height: 145px;
      background: white;
      color: #17233c;
      color-scheme: light;
      border: 1px solid #cbd5e1;
    }
    .tools {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    strong {
      margin-right: auto;
      font-size: 16px;
    }
    button {
      border: 1px solid #8997aa;
      padding: 8px 11px;
      border-radius: 7px;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    button:enabled:hover {
      box-shadow: inset 0 0 0 1px currentColor;
    }
    button:disabled {
      opacity: 0.55;
      cursor: default;
    }
    .primary {
      background: #1857ad;
      border-color: #1857ad;
      color: white;
    }
    .issue {
      color: #932419;
      background: #fff0ec;
      padding: 8px 12px;
    }
  `,
})
export class StockEditor {
  columns: ColumnRegular[] = [
    { prop: 'sku', name: 'Part', size: 66, readonly: true },
    { prop: 'min', name: 'Min', size: 52 },
    { prop: 'max', name: 'Max', size: 52 },
    { prop: 'applied', name: 'Applied', size: 82, readonly: true },
  ];
  private applied = initial;
  rows = signal(drafts(this.applied));
  result = computed(() => validate(this.rows()));
  dirty = signal(false);
  notice = signal('Double-click Min or Max, type a value and press Enter.');

  review() {
    this.rows.update((rows) => [...rows]);
    this.dirty.set(true);
    this.notice.set('Ready to apply. Check the new limits against Applied.');
  }

  setMinimum(min: string) {
    const bolts = this.rows().find((row) => row.sku === 'Bolts')!;
    bolts.min = min;
    bolts.max = '30';
    this.review();
  }

  apply() {
    const { values } = this.result();
    if (!values) return;
    this.applied = values;
    this.restore('Changes applied locally.');
  }

  discard() {
    this.restore('Draft discarded. Last applied limits restored.');
  }

  private restore(message: string) {
    this.rows.set(drafts(this.applied));
    this.dirty.set(false);
    this.notice.set(message);
  }
}
