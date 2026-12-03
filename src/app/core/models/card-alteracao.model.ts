export type Ambiente = 'LOCAL' | 'DEV' | 'QA';
export const AMBIENTES: Ambiente[] = ['LOCAL', 'DEV', 'QA'];

export type StatusCard = 'EM_DESENVOLVIMENTO' | 'PR_ABERTO' | 'SNAPSHOT_GERADO' | 'PRONTO_HOMOLOG';
export const STATUS_EDITAVEIS: StatusCard[] = ['EM_DESENVOLVIMENTO', 'PR_ABERTO', 'SNAPSHOT_GERADO'];
export const STATUS_LABEL: Record<StatusCard, string> = {
  EM_DESENVOLVIMENTO: 'Em desenvolvimento',
  PR_ABERTO: 'PR aberto',
  SNAPSHOT_GERADO: 'Snapshot gerado',
  PRONTO_HOMOLOG: 'Pronto p/ homologação',
};

export type TipoEvento =
  | 'CRIACAO' | 'NOVO_PR' | 'NOVO_SNAPSHOT' | 'DEPLOY_REALIZADO' | 'EDICAO_DADOS' | 'ENVIO_HOMOLOGACAO';

export interface CardAlteracao {
  id: number;
  tipoEvento: TipoEvento;
  autor: string;
  descricao: string;
  dataHora: string;
}
