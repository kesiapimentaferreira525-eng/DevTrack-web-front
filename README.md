# DevTrack Hub - Front-end

Interface web para acompanhamento de cards durante a fase de pré-homologação.

O DevTrack Hub centraliza o controle de demandas entre desenvolvimento e homologação, permitindo registrar cards, acompanhar Pull Requests e snapshots, atualizar ambientes e status, consultar o histórico de alterações e enviar demandas para homologação.

## Índice

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Executando o projeto](#executando-o-projeto)
- [Integração com a API](#integração-com-a-api)
- [Uso da aplicação](#uso-da-aplicação)
- [Estrutura de arquivos](#estrutura-de-arquivos)
- [Scripts disponíveis](#scripts-disponíveis)
- [Build de produção](#build-de-produção)
- [Erros e tratamento da API](#erros-e-tratamento-da-api)
- [Licença](#licença)

## Visão geral

A aplicação utiliza uma única rota principal, `/cards`, que apresenta um painel com os cards ativos em pré-homologação.

Na listagem é possível:

- Buscar cards por código ou título.
- Filtrar por responsável ou ambiente.
- Criar novos cards.
- Abrir o histórico completo de alterações.
- Atualizar dados de PR, snapshot, status e ambiente.
- Excluir um card.
- Enviar um card para homologação.

## Funcionalidades

### Cadastro de cards

Um novo card possui:

- Código do card.
- Título.
- Responsável.

Código, título e responsável são campos obrigatórios.

### Listagem e filtros

A tabela pode ser filtrada por:

- Termo de busca, aplicado ao código e ao título.
- Responsável.
- Ambiente atual.

O campo de busca possui atualização com debounce de 300 ms. Os responsáveis disponíveis são derivados dos cards carregados sem filtros ativos.

### Atualização e deploy

Durante a atualização de um card é possível informar:

- Link do Pull Request.
- Versão do snapshot.
- Ambiente atual.
- Status.
- Observação da alteração.
- Autor da alteração.

Ambientes suportados:

- `LOCAL`
- `DEV`
- `QA`

Status disponíveis para edição:

- `EM_DESENVOLVIMENTO`
- `PR_ABERTO`
- `SNAPSHOT_GERADO`

### Histórico de alterações

Cada card possui uma timeline lateral que apresenta eventos como:

- Criação.
- Novo Pull Request.
- Novo snapshot.
- Deploy realizado.
- Edição de dados.
- Envio para homologação.

O histórico informa o tipo do evento, descrição, data, hora e autor.

### Homologação

Ao confirmar o envio para homologação:

- O autor da ação deve ser informado.
- O card sai da lista ativa.
- O card não poderá mais ser editado pela interface.
- A ação é registrada no histórico.

### Exclusão

A exclusão é permanente e exige confirmação no navegador. Segundo o fluxo da aplicação, remover um card também remove o seu histórico.

### Notificações

Sucesso e erro das operações são exibidos por meio de um componente global de toast.

## Tecnologias

- Angular 17
- TypeScript 5.4
- Angular Standalone Components
- Angular Signals
- Angular Reactive Forms
- RxJS 7.8
- SCSS
- Angular Router
- Angular HttpClient
- Http Interceptor

## Arquitetura

O projeto segue uma organização por responsabilidade:

```text
src/app
├── core
│   ├── interceptors
│   ├── models
│   └── services
├── features
│   └── cards
│       ├── components
│       └── pages
└── shared
    └── components
```

### Core

- **interceptors:** normaliza erros HTTP.
- **models:** define os tipos e contratos utilizados pela aplicação.
- **services:** concentra as chamadas ao backend.

### Features

Contém a área de cards, incluindo a página do dashboard e os componentes de criação, edição, histórico e homologação.

### Shared

Contém componentes reutilizáveis, como badges de ambiente, badges de status e notificações toast.

## Pré-requisitos

- Node.js compatível com Angular 17. Recomenda-se Node.js 18 LTS ou 20 LTS.
- npm.
- Angular CLI.
- API de backend em execução.

Instale o Angular CLI globalmente, caso ainda não esteja disponível:

```bash
npm install -g @angular/cli
```

## Instalação

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/kesiapimentaferreira525-eng/DevTrack-web-front.git
cd DevTrack-web-front
npm install
```

Também é possível instalar diretamente a partir do arquivo de dependências:

```bash
npm ci
```

## Executando o projeto

O projeto inicia em modo de desenvolvimento e utiliza o proxy configurado em `proxy.conf.json`:

```bash
npm start
```

Por padrão, a aplicação ficará disponível em:

```text
http://localhost:4200
```

A aplicação espera que a API esteja disponível em:

```text
http://localhost:8083
```

O backend não precisa ser acessado diretamente pelo navegador, pois as requisições feitas para `/api` são encaminhadas pelo proxy do Angular.

### Configurando uma API diferente

Para mudar o endereço local da API, edite o arquivo `proxy.conf.json`:

```json
{
  "/api": {
    "target": "http://localhost:8083",
    "secure": false
  }
}
```

Após alterar o proxy, reinicie o servidor de desenvolvimento.

## Integração com a API

A URL base da aplicação é definida em `src/environments/environment.ts`:

```typescript
export const environment = { apiUrl: '/api' };
```

O `CardService` utiliza os seguintes endpoints:

| Método | Endpoint | Descrição |
| --- | --- | --- |
| `GET` | `/api/cards` | Lista cards com filtros opcionais |
| `GET` | `/api/cards/:id` | Obtém card e histórico |
| `POST` | `/api/cards` | Cria um card |
| `PUT` | `/api/cards/:id` | Atualiza um card |
| `DELETE` | `/api/cards/:id` | Exclui um card |
| `PATCH` | `/api/cards/:id/homologar` | Envia um card para homologação |

### Filtros da listagem

O endpoint `GET /api/cards` aceita os seguintes parâmetros:

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `termo` | string | Busca por código ou título |
| `responsavel` | string | Filtra pelo responsável |
| `ambiente` | `LOCAL`, `DEV` ou `QA` | Filtra pelo ambiente atual |

Exemplo:

```text
/api/cards?termo=CARD&responsavel=Maria&ambiente=QA
```

### Contratos principais

Payload de criação:

```json
{
  "codigoCard": "CARD-1234",
  "titulo": "Descrição da demanda",
  "responsavel": "Maria Silva"
}
```

Payload de atualização:

```json
{
  "linkPr": "https://github.com/org/repo/pull/42",
  "versaoSnapshot": "1.4.0-SNAPSHOT",
  "ambienteAtual": "QA",
  "status": "SNAPSHOT_GERADO",
  "observacao": "Snapshot publicado",
  "autor": "Maria Silva"
}
```

Payload de homologação:

```json
{
  "autor": "Maria Silva"
}
```

## Uso da aplicação

### Cadastrar um card

1. Clique em **Novo Card**.
2. Informe o código, título e responsável.
3. Clique em **Salvar**.

### Atualizar um card

1. Localize o card na tabela.
2. Clique em **Atualizar / Deploy**.
3. Informe o PR, snapshot, ambiente, status e observação.
4. Informe o autor da alteração.
5. Clique em **Salvar**.

### Consultar o histórico

Clique no botão **Histórico** de qualquer card. A timeline será aberta no lado direito da tela.

### Enviar para homologação

1. Clique em **Enviar para Homologação**.
2. Informe seu nome.
3. Confirme o envio.

Depois da operação, o card é removido da listagem ativa.

### Excluir um card

Clique em **Excluir** e confirme a ação na janela do navegador. O card só será removido após a confirmação e uma resposta bem-sucedida da API.

## Estrutura de arquivos

```text
.
├── src
│   ├── app
│   │   ├── core
│   │   │   ├── interceptors
│   │   │   │   └── http-error.interceptor.ts
│   │   │   ├── models
│   │   │   │   ├── card.model.ts
│   │   │   │   └── card-alteracao.model.ts
│   │   │   └── services
│   │   │       ├── card.service.ts
│   │   │       └── toast.service.ts
│   │   ├── features
│   │   │   └── cards
│   │   │       ├── components
│   │   │       └── pages
│   │   ├── shared
│   │   │   └── components
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments
│   │   └── environment.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── angular.json
├── package.json
├── package-lock.json
├── proxy.conf.json
├── tsconfig.json
└── tsconfig.app.json
```

## Scripts disponíveis

No diretório do projeto, os scripts podem ser executados com npm:

```bash
npm start
```

Inicia o servidor de desenvolvimento com `proxy.conf.json`.

```bash
npm run build
```

Gera o build de produção configurado no `angular.json`.

```bash
npm run ng -- <comando>
```

Permite executar comandos do Angular CLI diretamente.

Exemplos:

```bash
npm run ng -- serve
npm run ng -- build --configuration development
```

## Build de produção

Para gerar os arquivos distribuíveis:

```bash
npm run build
```

Os arquivos serão gerados em:

```text
dist/devtrack-web
```

O comando usa a configuração de produção definida no `angular.json`, com output hashing habilitado.

Importante: em produção, o proxy do Angular não é usado automaticamente. Configure o servidor web ou a infraestrutura para encaminhar `/api` à URL real do backend, ou ajuste `src/environments/environment.ts` antes do build.

## Erros e tratamento da API

Todas as requisições passam pelo interceptor `httpErrorInterceptor`.

Quando possível, o interceptor usa:

- `mensagem` enviada pelo backend.
- `detalhes` enviados pelo backend.
- Status HTTP recebido pelo navegador.

Se não houver conexão com a API, a aplicação retorna uma mensagem indicando que o backend pode estar fora do ar.

Erros são apresentados:

- Dentro dos modais e diálogos.
- Na área principal da listagem.
- Por meio dos toasts para operações como exclusão e homologação.

## Licença

Este projeto está licenciado sob a [Apache License 2.0](LICENSE).
