import { Component, computed, signal } from '@angular/core';
import { RevoGrid, type ColumnRegular } from '@revolist/angular-datagrid';
import { changedParts, type Draft, drafts, initial, validate } from './stock';

@Component({
  selector: 'stock-editor',
  standalone: true,
  imports: [RevoGrid],
  template: `
    <div class="tools">
      <strong>Restock levels</strong>
      <span>{{ changed().length }} of {{ rows().length }} parts edited</span>
    </div>
    <div class="tools">
      <button type="button" (click)="editBolts({ min: '35', max: '30' })">
        Try invalid edit
      </button>
      <button type="button" (click)="editBolts({ max: '60' })">
        Set Max to 60
      </button>
      <button type="button" (click)="editBolts({ min: '18' })">
        Fix minimum
      </button>
    </div>
    <revo-grid
      [columns]="columns"
      [source]="rows()"
      [stretch]="true"
      [rowSize]="36"
      (beforeedit)="savingCell.set(true)"
      (afteredit)="finishEdit()"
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
        type="button"
        class="primary"
        [disabled]="savingCell() || !changed().length || !result().values"
        (click)="apply()"
      >
        Apply changes
      </button>
      <button
        type="button"
        [disabled]="savingCell() || !changed().length"
        (click)="discard()"
      >
        Discard
      </button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 14px;
      max-width: 680px;
      margin: 16px auto;
      color: #17233c;
      background: #fff;
      padding: clamp(8px, 2vw, 18px);
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      font:
        14px/1.5 system-ui,
        sans-serif;
    }
    revo-grid {
      min-height: 0;
      height: 154px;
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
      font-size: 19px;
    }
    span {
      color: #425778;
    }
    button:focus-visible {
      outline: 2px solid #1857ad;
      outline-offset: 2px;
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
      border-left: 3px solid #c33c2c;
      margin: 4px 0;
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
  changed = computed(() => changedParts(this.rows()));
  savingCell = signal(false);
  notice = signal('Double-click Min or Max, type a value and press Enter.');

  finishEdit() {
    this.review();
    this.savingCell.set(false);
  }

  private review() {
    this.rows.update((rows) => [...rows]);
    this.notice.set(
      this.changed().length
        ? 'Ready to apply. Check ' +
            this.changed().join(', ') +
            ' against Applied.'
        : 'No pending changes.',
    );
  }

  editBolts(changes: Partial<Pick<Draft, 'min' | 'max'>>) {
    const bolts = this.rows().find((row) => row.sku === 'Bolts');
    if (!bolts || this.savingCell()) return;
    Object.assign(bolts, changes);
    this.review();
  }

  apply() {
    const { values } = this.result();
    if (this.savingCell() || !values || !this.changed().length) return;
    this.applied = values;
    this.restore('Changes applied locally.');
  }

  discard() {
    if (this.savingCell()) return;
    this.restore('Draft discarded. Last applied limits restored.');
  }

  private restore(message: string) {
    this.rows.set(drafts(this.applied));
    this.notice.set(message);
  }
}
