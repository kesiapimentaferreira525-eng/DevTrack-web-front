import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; tipo: 'sucesso' | 'erro'; mensagem: string; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private seq = 0;

  sucesso(mensagem: string) { this.push('sucesso', mensagem); }
  erro(mensagem: string) { this.push('erro', mensagem); }

  private push(tipo: Toast['tipo'], mensagem: string) {
    const id = ++this.seq;
    this.toasts.update((t) => [...t, { id, tipo, mensagem }]);
    setTimeout(() => this.toasts.update((t) => t.filter((x) => x.id !== id)), 3500);
  }
}
