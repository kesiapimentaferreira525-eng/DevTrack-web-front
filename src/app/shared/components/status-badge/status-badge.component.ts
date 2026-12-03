import { Component, Input } from '@angular/core';
import { STATUS_LABEL, StatusCard } from '../../../core/models/card-alteracao.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="status" [attr.data-s]="status"><i></i>{{ label }}</span>`,
  styles: [`
    .status { display:inline-flex; align-items:center; gap:6px; font-size:12.5px; white-space:nowrap; }
    i { width:7px; height:7px; border-radius:50%; background:var(--muted); }
    [data-s=PR_ABERTO] i { background:var(--dev); }
    [data-s=SNAPSHOT_GERADO] i { background:var(--qa); }
    [data-s=PRONTO_HOMOLOG] i { background:var(--success); }
  `],
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: StatusCard;
  get label() { return STATUS_LABEL[this.status]; }
}
