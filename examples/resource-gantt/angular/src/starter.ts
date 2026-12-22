import '@angular/compiler';
import {
  Component,
  Directive,
  ElementRef,
  Input,
  ViewEncapsulation,
  inject,
  provideZonelessChangeDetection,
  type ApplicationRef,
  type OnChanges,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { RevoGrid } from '@revolist/angular-datagrid';
import { mountPlanner, type GridData } from '../../shared/planner';

@Directive({ selector: '[plannerData]', standalone: true })
class PlannerDataDirective implements OnChanges {
  @Input({ required: true }) plannerData!: GridData;
  private grid = inject(ElementRef<HTMLRevoGridElement>).nativeElement;

  ngOnChanges() {
    const { source, ...properties } = this.plannerData;
    Object.assign(this.grid, properties);
    this.grid.source = source;
  }
}

@Component({
  selector: 'resource-gantt-grid',
  standalone: true,
  imports: [RevoGrid, PlannerDataDirective],
  encapsulation: ViewEncapsulation.None,
  template: '@if (data) { <revo-grid [plannerData]="data" /> }',
})
class PlannerGrid {
  @Input() data?: GridData;
}

export function mount(root: HTMLElement) {
  let app: ApplicationRef | undefined;
  let dispose: (() => void) | undefined;
  let cancelled = false;

  void createApplication({ providers: [provideZonelessChangeDetection()] })
    .then((application) => {
      if (cancelled) {
        application.destroy();
        return;
      }

      app = application;
      dispose = mountPlanner(root, (host, data) => {
        const element = document.createElement('resource-gantt-grid');
        element.style.display = 'contents';
        host.append(element);
        const component = application.bootstrap(PlannerGrid, element);
        component.setInput('data', data);
        return () => {
          component.destroy();
          element.remove();
        };
      });
    })
    .catch((cause: unknown) => {
      if (!cancelled) root.textContent = 'Could not load the Angular planner.';
      console.error(cause);
    });

  return () => {
    cancelled = true;
    dispose?.();
    app?.destroy();
  };
}
