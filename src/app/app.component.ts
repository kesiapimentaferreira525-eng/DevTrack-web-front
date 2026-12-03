import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent],
  template: `
    <header class="topbar">
      <div class="brand"><span class="logo">◆</span> DevTrack Hub</div>
      <span class="tag">Pré-homologação</span>
    </header>
    <main><router-outlet /></main>
    <app-toast />
  `,
  styles: [`
    .topbar { display:flex; align-items:center; justify-content:space-between; padding:16px 32px;
      border-bottom:1px solid var(--border); background:var(--surface); }
    .brand { font-weight:700; font-size:16px; display:flex; gap:8px; align-items:center; }
    .logo { color:var(--primary); }
    .tag { color:var(--muted); font-size:12px; border:1px solid var(--border); padding:4px 10px; border-radius:999px; }
    main { padding:28px 32px; max-width:1400px; margin:0 auto; }
  `],
})
export class AppComponent {}
