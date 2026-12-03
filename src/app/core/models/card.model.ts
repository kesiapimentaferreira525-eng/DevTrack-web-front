import { Ambiente, CardAlteracao, StatusCard } from './card-alteracao.model';

export interface Card {
  id: number;
  codigoCard: string;
  titulo: string;
  responsavel: string;
  status: StatusCard;
  ambienteAtual: Ambiente;
  linkPr: string | null;
  versaoSnapshot: string | null;
  dataCriacao: string;
  ultimaAtualizacao: string;
}

export interface CardDetalhe {
  card: Card;
  historico: CardAlteracao[];
}

export interface CardCreatePayload {
  codigoCard: string;
  titulo: string;
  responsavel: string;
}

export interface CardUpdatePayload {
  linkPr: string | null;
  versaoSnapshot: string | null;
  ambienteAtual: Ambiente;
  status: StatusCard;
  observacao: string | null;
  autor: string;
}

export interface CardFiltros {
  termo?: string | null;
  responsavel?: string | null;
  ambiente?: Ambiente | null;
}

export interface ApiError {
  status: number;
  mensagem: string;
  detalhes: string[];
}
