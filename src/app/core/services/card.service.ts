import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Card, CardCreatePayload, CardDetalhe, CardFiltros, CardUpdatePayload } from '../models/card.model';

@Injectable({ providedIn: 'root' })
export class CardService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/cards`;

  listar(filtros: CardFiltros = {}): Observable<Card[]> {
    let params = new HttpParams();
    if (filtros.termo?.trim()) params = params.set('termo', filtros.termo.trim());
    if (filtros.responsavel?.trim()) params = params.set('responsavel', filtros.responsavel.trim());
    if (filtros.ambiente) params = params.set('ambiente', filtros.ambiente);
    return this.http.get<Card[]>(this.url, { params });
  }

  detalhar(id: number): Observable<CardDetalhe> {
    return this.http.get<CardDetalhe>(`${this.url}/${id}`);
  }

  criar(payload: CardCreatePayload): Observable<Card> {
    return this.http.post<Card>(this.url, payload);
  }

  atualizar(id: number, payload: CardUpdatePayload): Observable<Card> {
    return this.http.put<Card>(`${this.url}/${id}`, payload);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  homologar(id: number, autor: string): Observable<Card> {
    return this.http.patch<Card>(`${this.url}/${id}/homologar`, { autor });
  }
}
