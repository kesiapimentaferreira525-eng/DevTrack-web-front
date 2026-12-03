import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardService } from '../../../../core/services/card.service';
import { ApiError, Card } from '../../../../core/models/card.model';
import { AMBIENTES, Ambiente, STATUS_EDITAVEIS, STATUS_LABEL, StatusCard } from '../../../../core/models/card-alteracao.model';

@Component({
  selector: 'app-card-edit-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="backdrop" (click)="fechar.emit()">
      <form class="modal" [formGroup]="form" (ngSubmit)="salvar()" (click)="$event.stopPropagation()">
        <h2>Atualizar / Deploy</h2>
        <p class="sub"><span class="mono">{{ card.codigoCard }}</span> · {{ card.titulo }}</p>
        @if (erro()) { <div class="alert">{{ erro() }}</div> }
        <div class="field">
          <label for="pr">Link do PR</label>
          <input id="pr" formControlName="linkPr" placeholder="https://github.com/org/repo/pull/42" />
        </div>
        <div class="field">
          <label for="snap">Versão do Snapshot</label>
          <input id="snap" class="mono" formControlName="versaoSnapshot" placeholder="1.4.0-SNAPSHOT" />
        </div>
        <div class="row">
          <div class="field">
            <label for="amb">Ambiente</label>
            <select id="amb" formControlName="ambienteAtual">
              @for (a of ambientes; track a) { <option [value]="a">{{ a }}</option> }
            </select>
          </div>
          <div class="field">
            <label for="st">Status</label>
            <select id="st" formControlName="status">
              @for (s of statusList; track s) { <option [value]="s">{{ statusLabel[s] }}</option> }
            </select>
          </div>
        </div>
        <div class="field">
          <label for="obs">Observação</label>
          <textarea id="obs" rows="2" formControlName="observacao" placeholder="Opcional"></textarea>
        </div>
        <div class="field">
          <label for="autor">Autor da Alteração *</label>
          <input id="autor" formControlName="autor" placeholder="Seu nome" [class.invalid]="autorInvalido()" />
          @if (autorInvalido()) { <span class="error">Autor da alteração é obrigatório.</span> }
        </div>
        <div class="actions">
          <button type="button" class="btn" (click)="fechar.emit()">Cancelar</button>
          <button type="submit" class="btn primary" [disabled]="form.invalid || salvando()">
            {{ salvando() ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`.row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }`],
})
export class CardEditModalComponent implements OnInit {
  @Input({ required: true }) card!: Card;
  @Output() fechar = new EventEmitter<void>();
  @Output() atualizado = new EventEmitter<Card>();

  private readonly service = inject(CardService);
  readonly ambientes = AMBIENTES;
  readonly statusList = STATUS_EDITAVEIS;
  readonly statusLabel = STATUS_LABEL;
  readonly erro = signal<string | null>(null);
  readonly salvando = signal(false);

  readonly form = new FormGroup({
    linkPr: new FormControl('', { nonNullable: true }),
    versaoSnapshot: new FormControl('', { nonNullable: true }),
    ambienteAtual: new FormControl<Ambiente>('LOCAL', { nonNullable: true }),
    status: new FormControl<StatusCard>('EM_DESENVOLVIMENTO', { nonNullable: true }),
    observacao: new FormControl('', { nonNullable: true }),
    autor: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)] }),
  });

  ngOnInit() {
    this.form.patchValue({
      linkPr: this.card.linkPr ?? '',
      versaoSnapshot: this.card.versaoSnapshot ?? '',
      ambienteAtual: this.card.ambienteAtual,
      status: this.card.status,
    });
  }

  autorInvalido() {
    const c = this.form.controls.autor;
    return c.invalid && (c.touched || c.dirty);
  }

  salvar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.salvando.set(true);
    this.erro.set(null);
    this.service.atualizar(this.card.id, {
      linkPr: v.linkPr,
      versaoSnapshot: v.versaoSnapshot,
      ambienteAtual: v.ambienteAtual,
      status: v.status,
      observacao: v.observacao.trim() || null,
      autor: v.autor.trim(),
    }).subscribe({
      next: (card) => { this.salvando.set(false); this.atualizado.emit(card); },
      error: (e: ApiError) => { this.salvando.set(false); this.erro.set(e.mensagem); },
    });
  }
}
