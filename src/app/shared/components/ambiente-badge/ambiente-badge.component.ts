import { Component, Input } from '@angular/core';
import { Ambiente } from '../../../core/models/card-alteracao.model';

@Component({
  selector: 'app-ambiente-badge',
  standalone: true,
  template: `<span class="badge" [class]="'badge ' + ambiente.toLowerCase()">{{ ambiente }}</span>`,
  styles: [`
    .badge { font-size:11px; font-weight:700; letter-spacing:.04em; padding:3px 8px; border-radius:6px; border:1px solid; }
    .local { color:var(--local); border-color:var(--local); }
    .dev { color:var(--dev); border-color:var(--dev); background:rgba(62,166,255,.08); }
    .qa { color:var(--qa); border-color:var(--qa); background:rgba(245,184,61,.08); }
  `],
})
export class AmbienteBadgeComponent {
  @Input({ required: true }) ambiente!: Ambiente;
}
