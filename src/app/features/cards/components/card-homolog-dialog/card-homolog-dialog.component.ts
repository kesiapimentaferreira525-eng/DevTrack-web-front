import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardService } from '../../../../core/services/card.service';
import { ApiError, Card } from '../../../../core/models/card.model';

@Component({
  selector: 'app-card-homolog-dialog',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="backdrop" (click)="fechar.emit()">
      <form class="modal" (ngSubmit)="confirmar()" (click)="$event.stopPropagation()">
        <h2>Enviar para homologação?</h2>
        <p class="sub">
          O card <span class="mono">{{ card.codigoCard }}</span> sairá da lista ativa e não poderá mais ser editado.
        </p>
        @if (erro()) { <div class="alert">{{ erro() }}</div> }
        <div class="field">
          <label for="autorH">Seu nome *</label>
          <input id="autorH" [formControl]="autor" placeholder="Quem está enviando" />
        </div>
        <div class="actions">
          <button type="button" class="btn" (click)="fechar.emit()">Cancelar</button>
          <button type="submit" class="btn primary" [disabled]="autor.invalid || enviando()">
            {{ enviando() ? 'Enviando...' : 'Confirmar envio' }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class CardHomologDialogComponent {
  @Input({ required: true }) card!: Card;
  @Output() fechar = new EventEmitter<void>();
  @Output() homologado = new EventEmitter<Card>();

  private readonly service = inject(CardService);
  readonly autor = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)] });
  readonly erro = signal<string | null>(null);
  readonly enviando = signal(false);

  confirmar() {
    if (this.autor.invalid) return;
    this.enviando.set(true);
    this.service.homologar(this.card.id, this.autor.value.trim()).subscribe({
      next: (c) => { this.enviando.set(false); this.homologado.emit(c); },
      error: (e: ApiError) => { this.enviando.set(false); this.erro.set(e.mensagem); },
    });
  }
}
