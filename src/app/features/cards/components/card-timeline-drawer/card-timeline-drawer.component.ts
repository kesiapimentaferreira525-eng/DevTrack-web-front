import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CardService } from '../../../../core/services/card.service';
import { ApiError, CardDetalhe } from '../../../../core/models/card.model';
import { TipoEvento } from '../../../../core/models/card-alteracao.model';
import { AmbienteBadgeComponent } from '../../../../shared/components/ambiente-badge/ambiente-badge.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

const EVENTO: Record<TipoEvento, { icone: string; label: string; cor: string }> = {
  CRIACAO: { icone: '✦', label: 'Criação', cor: 'var(--primary)' },
  NOVO_PR: { icone: '⇅', label: 'Novo PR', cor: 'var(--dev)' },
  NOVO_SNAPSHOT: { icone: '◉', label: 'Novo snapshot', cor: 'var(--qa)' },
  DEPLOY_REALIZADO: { icone: '▲', label: 'Deploy', cor: 'var(--success)' },
  EDICAO_DADOS: { icone: '✎', label: 'Edição', cor: 'var(--muted)' },
  ENVIO_HOMOLOGACAO: { icone: '✓', label: 'Enviado p/ homologação', cor: 'var(--success)' },
};

@Component({
  selector: 'app-card-timeline-drawer',
  standalone: true,
  imports: [DatePipe, AmbienteBadgeComponent, StatusBadgeComponent],
  template: `
    <div class="overlay" (click)="fechar.emit()"></div>
    <aside class="drawer" aria-label="Histórico do card">
      <header>
        <button class="btn sm close" (click)="fechar.emit()">✕</button>
        @if (detalhe(); as d) {
          <span class="mono code">{{ d.card.codigoCard }}</span>
          <h2>{{ d.card.titulo }}</h2>
          <div class="meta">
            <app-status-badge [status]="d.card.status" />
            <app-ambiente-badge [ambiente]="d.card.ambienteAtual" />
            <span>{{ d.card.responsavel }}</span>
            @if (d.card.versaoSnapshot) { <span class="mono">{{ d.card.versaoSnapshot }}</span> }
          </div>
        } @else { <h2>Carregando...</h2> }
      </header>
      @if (erro()) { <div class="alert">{{ erro() }}</div> }
      @if (detalhe(); as d) {
        <ol class="timeline">
          @for (ev of d.historico; track ev.id) {
            <li>
              <span class="dot" [style.borderColor]="evento(ev.tipoEvento).cor" [style.color]="evento(ev.tipoEvento).cor">
                {{ evento(ev.tipoEvento).icone }}
              </span>
              <div class="body">
                <div class="top">
                  <strong [style.color]="evento(ev.tipoEvento).cor">{{ evento(ev.tipoEvento).label }}</strong>
                  <time>{{ ev.dataHora | date: 'dd/MM/yyyy HH:mm' }}</time>
                </div>
                <p>{{ ev.descricao }}</p>
                <span class="autor">por {{ ev.autor }}</span>
              </div>
            </li>
          } @empty { <p class="vazio">Nenhum evento registrado.</p> }
        </ol>
      }
    </aside>
  `,
  styles: [`
    .overlay { position:fixed; inset:0; background:rgba(0,0,0,.5); z-index:40; }
    .drawer { position:fixed; top:0; right:0; bottom:0; width:min(460px,100vw); background:var(--surface);
      border-left:1px solid var(--border); z-index:41; overflow:auto; padding:24px; }
    header { position:relative; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:20px; }
    .close { position:absolute; top:0; right:0; }
    .code { color:var(--primary); }
    h2 { margin:6px 40px 12px 0; font-size:18px; }
    .meta { display:flex; flex-wrap:wrap; gap:10px; align-items:center; color:var(--muted); font-size:12.5px; }
    .timeline { list-style:none; margin:0; padding:0; position:relative; }
    .timeline::before { content:''; position:absolute; left:15px; top:8px; bottom:8px; width:2px; background:var(--border); }
    li { display:flex; gap:14px; margin-bottom:20px; position:relative; }
    .dot { width:32px; height:32px; flex-shrink:0; border-radius:50%; border:2px solid; background:var(--surface);
      display:flex; align-items:center; justify-content:center; font-size:13px; }
    .body { flex:1; background:var(--surface-2); border:1px solid var(--border); border-radius:10px; padding:10px 12px; }
    .top { display:flex; justify-content:space-between; gap:8px; font-size:12.5px; }
    time { color:var(--muted); }
    p { margin:6px 0; word-break:break-word; }
    .autor { color:var(--muted); font-size:12px; }
    .vazio { color:var(--muted); }
  `],
})
export class CardTimelineDrawerComponent implements OnInit {
  @Input({ required: true }) cardId!: number;
  @Output() fechar = new EventEmitter<void>();

  private readonly service = inject(CardService);
  readonly detalhe = signal<CardDetalhe | null>(null);
  readonly erro = signal<string | null>(null);

  ngOnInit() {
    this.service.detalhar(this.cardId).subscribe({
      next: (d) => this.detalhe.set(d),
      error: (e: ApiError) => this.erro.set(e.mensagem),
    });
  }

  evento(t: TipoEvento) { return EVENTO[t]; }
}
