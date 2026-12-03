import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardService } from '../../../../core/services/card.service';
import { ApiError, Card } from '../../../../core/models/card.model';

@Component({
  selector: 'app-card-create-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="backdrop" (click)="fechar.emit()">
      <form class="modal" [formGroup]="form" (ngSubmit)="salvar()" (click)="$event.stopPropagation()">
        <h2>Novo card</h2>
        <p class="sub">Registre sua demanda para começar o rastreamento.</p>
        @if (erro()) { <div class="alert">{{ erro() }}</div> }
        <div class="field">
          <label for="codigo">Código do Card</label>
          <input id="codigo" formControlName="codigoCard" placeholder="CARD-1234"
                 [class.invalid]="invalido('codigoCard')" />
          @if (invalido('codigoCard')) { <span class="error">Código é obrigatório.</span> }
        </div>
        <div class="field">
          <label for="titulo">Título</label>
          <input id="titulo" formControlName="titulo" placeholder="Descreva a demanda"
                 [class.invalid]="invalido('titulo')" />
          @if (invalido('titulo')) { <span class="error">Título é obrigatório.</span> }
        </div>
        <div class="field">
          <label for="responsavel">Responsável (Seu Nome)</label>
          <input id="responsavel" formControlName="responsavel" placeholder="Maria Silva"
                 [class.invalid]="invalido('responsavel')" />
          @if (invalido('responsavel')) { <span class="error">Responsável é obrigatório.</span> }
        </div>
        <div class="actions">
          <button type="button" class="btn" (click)="fechar.emit()">Cancelar</button>
          <button type="submit" class="btn primary" [disabled]="salvando()">
            {{ salvando() ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class CardCreateModalComponent {
  @Output() fechar = new EventEmitter<void>();
  @Output() criado = new EventEmitter<Card>();

  private readonly service = inject(CardService);
  readonly erro = signal<string | null>(null);
  readonly salvando = signal(false);

  readonly form = new FormGroup({
    codigoCard: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(50)] }),
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(255)] }),
    responsavel: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
  });

  invalido(campo: keyof typeof this.form.controls) {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  salvar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.salvando.set(true);
    this.erro.set(null);
    this.service.criar(this.form.getRawValue()).subscribe({
      next: (card) => { this.salvando.set(false); this.criado.emit(card); },
      error: (e: ApiError) => { this.salvando.set(false); this.erro.set(e.mensagem); },
    });
  }
}
