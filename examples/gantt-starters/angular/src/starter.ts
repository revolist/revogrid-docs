import '@angular/compiler';
import {
  Component,
  Directive,
  ElementRef,
  Input,
  inject,
  provideZonelessChangeDetection,
  signal,
  type ApplicationRef,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { RevoGrid } from '@revolist/angular-datagrid';
import {
  columns,
  gridData,
  plugins,
  projectStorage,
  watchTheme,
} from './project';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';
import './style.css';

@Directive({ selector: '[starterProject]', standalone: true })
class StarterProjectDirective implements OnChanges {
  @Input({ required: true }) starterProject!: ReturnType<typeof gridData>;
  private grid = inject(ElementRef<HTMLRevoGridElement>).nativeElement;

  ngOnChanges() {
    const { source, ...ganttProperties } = this.starterProject;
    Object.assign(this.grid, ganttProperties);
    this.grid.source = source;
  }
}

@Component({
  selector: 'gantt-starter-app',
  standalone: true,
  imports: [RevoGrid, StarterProjectDirective],
  template: `
    <section class="gantt-starter" [attr.data-theme]="theme()">
      <div class="starter-controls">
        <button type="button" (click)="save()">Save project</button>
        <button type="button" (click)="load('reload')">Reload saved</button>
        <button type="button" (click)="load('reset')">Reset sample</button>
        <span class="starter-status" role="status">{{ message() }}</span>
      </div>
      @for (view of [view()]; track view) {
        <revo-grid
          [theme]="theme()"
          [columns]="columns"
          [plugins]="plugins"
          [starterProject]="view"
          (gantt-project-commit)="commit($event)"
        />
      }
    </section>
  `,
})
export class StarterComponent implements OnDestroy {
  private storage = projectStorage('angular');
  private initial = this.storage.initial();
  protected view = signal(gridData(this.initial.project));
  protected message = signal(this.initial.message);
  protected theme = signal('compact');
  protected columns = columns;
  protected plugins = plugins;
  private stopTheme = watchTheme((theme) => this.theme.set(theme));

  protected commit(event: Event) {
    this.message.set(this.storage.commit(event));
  }

  protected save() {
    this.message.set(this.storage.save());
  }

  protected load(action: 'reload' | 'reset') {
    const result = this.storage[action]();
    this.message.set(result.message);
    if (result.project) this.view.set(gridData(result.project));
  }

  ngOnDestroy() {
    this.stopTheme();
  }
}

export function mount(root: HTMLElement) {
  let app: ApplicationRef | undefined;
  let cancelled = false;
  void createApplication({ providers: [provideZonelessChangeDetection()] })
    .then((application) => {
      if (cancelled) {
        application.destroy();
        return;
      }
      app = application;
      app.bootstrap(StarterComponent, root);
    })
    .catch((error: unknown) => {
      if (!cancelled)
        root.textContent = 'Could not load the Angular Gantt starter.';
      console.error(error);
    });
  return () => {
    cancelled = true;
    app?.destroy();
  };
}
