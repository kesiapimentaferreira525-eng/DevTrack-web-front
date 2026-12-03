import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="stack">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class.erro]="t.tipo === 'erro'" role="status">{{ t.mensagem }}</div>
      }
    </div>
  `,
  styles: [`
    .stack { position:fixed; bottom:24px; right:24px; display:flex; flex-direction:column; gap:8px; z-index:100; }
    .toast { background:var(--surface-2); border:1px solid var(--success); border-left:4px solid var(--success);
      padding:12px 16px; border-radius:8px; min-width:260px; box-shadow:0 8px 24px rgba(0,0,0,.4); }
    .toast.erro { border-color:var(--danger); }
  `],
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
