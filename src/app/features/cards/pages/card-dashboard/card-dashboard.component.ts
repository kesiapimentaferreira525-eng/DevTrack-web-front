import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, startWith, switchMap, tap, catchError, of } from 'rxjs';
import { CardService } from '../../../../core/services/card.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ApiError, Card, CardFiltros } from '../../../../core/models/card.model';
import { AMBIENTES, Ambiente } from '../../../../core/models/card-alteracao.model';
import { AmbienteBadgeComponent } from '../../../../shared/components/ambiente-badge/ambiente-badge.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { CardCreateModalComponent } from '../../components/card-create-modal/card-create-modal.component';
import { CardEditModalComponent } from '../../components/card-edit-modal/card-edit-modal.component';
import { CardTimelineDrawerComponent } from '../../components/card-timeline-drawer/card-timeline-drawer.component';
import { CardHomologDialogComponent } from '../../components/card-homolog-dialog/card-homolog-dialog.component';
import { Subject, merge } from 'rxjs';

@Component({
  selector: 'app-card-dashboard',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, AmbienteBadgeComponent, StatusBadgeComponent,
    CardCreateModalComponent, CardEditModalComponent, CardTimelineDrawerComponent, CardHomologDialogComponent,
  ],
  templateUrl: './card-dashboard.component.html',
  styleUrl: './card-dashboard.component.scss',
})
export class CardDashboardComponent implements OnInit {
  private readonly service = inject(CardService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly recarregar$ = new Subject<void>();

  readonly ambientes = AMBIENTES;
  readonly cards = signal<Card[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  readonly criando = signal(false);
  readonly editando = signal<Card | null>(null);
  readonly historicoId = signal<number | null>(null);
  readonly homologando = signal<Card | null>(null);
  readonly excluindoId = signal<number | null>(null);

  readonly filtros = new FormGroup({
    termo: new FormControl('', { nonNullable: true }),
    responsavel: new FormControl('', { nonNullable: true }),
    ambiente: new FormControl<Ambiente | ''>('', { nonNullable: true }),
  });

  readonly responsaveis = signal<string[]>([]);
  readonly temFiltro = signal(false);
  readonly total = computed(() => this.cards().length);

  ngOnInit() {
    const termo$ = this.filtros.controls.termo.valueChanges.pipe(debounceTime(300), distinctUntilChanged());
    const outros$ = merge(
      this.filtros.controls.responsavel.valueChanges,
      this.filtros.controls.ambiente.valueChanges,
    );
    merge(termo$, outros$, this.recarregar$)
      .pipe(
        startWith(null),
        tap(() => { this.carregando.set(true); this.erro.set(null); }),
        switchMap(() => {
          const v = this.filtros.getRawValue();
          const f: CardFiltros = { termo: v.termo, responsavel: v.responsavel, ambiente: v.ambiente || null };
          this.temFiltro.set(!!(v.termo || v.responsavel || v.ambiente));
          return this.service.listar(f).pipe(
            catchError((e: ApiError) => { this.erro.set(e.mensagem); return of([] as Card[]); }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((cards) => {
        this.cards.set(cards);
        this.carregando.set(false);
        if (!this.temFiltro()) {
          this.responsaveis.set([...new Set(cards.map((c) => c.responsavel))].sort((a, b) => a.localeCompare(b)));
        }
      });
  }

  limparFiltros() {
    this.filtros.reset({ termo: '', responsavel: '', ambiente: '' });
  }

  aoCriar(card: Card) {
    this.criando.set(false);
    this.toast.sucesso(`Card ${card.codigoCard} cadastrado com sucesso!`);
    this.recarregar$.next();
  }

  aoAtualizar(card: Card) {
    this.editando.set(null);
    this.cards.update((lista) => lista.map((c) => (c.id === card.id ? card : c)));
    this.toast.sucesso(`Card ${card.codigoCard} atualizado.`);
  }

  aoHomologar(card: Card) {
    this.homologando.set(null);
    this.cards.update((lista) => lista.filter((c) => c.id !== card.id));
    this.toast.sucesso(`Card ${card.codigoCard} enviado para homologação.`);
  }

  excluir(card: Card) {
    if (this.excluindoId() !== null) return;
    const confirmado = window.confirm(
      `Deseja excluir o card ${card.codigoCard}? Esta ação é permanente e também removerá o histórico.`,
    );
    if (!confirmado) return;

    this.excluindoId.set(card.id);
    this.service.excluir(card.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.cards.update((lista) => lista.filter((c) => c.id !== card.id));
        this.excluindoId.set(null);
        this.toast.sucesso(`Card ${card.codigoCard} excluído.`);
      },
      error: (e: ApiError) => {
        this.excluindoId.set(null);
        this.toast.erro(e.mensagem);
      },
    });
  }
}
