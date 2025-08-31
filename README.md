
# @lamersv/logger

Logger **leve em TypeScript** para Node.js com **API fluente**, saída colorida no console, **persistência opcional em arquivo** e **transports plugáveis**. O pacote expõe uma instância pronta `Logger` e a classe `CustomLogger` para você compor seu próprio pipeline. Também exporta utilidades como `dateFormatted` e enums/tipos para uso tipado.

## Instalação

Publicado no GitHub Packages sob o escopo `@lamersv`. Configure o `.npmrc` do seu projeto com um token que tenha permissão de leitura de packages:

```
@lamersv:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Depois, instale com seu gerenciador preferido:

```
npm install @lamersv/logger
```

```
yarn add @lamersv/logger
```

```
pnpm add @lamersv/logger
```

## Início rápido

```ts
import { Logger, ConsoleTransport, FileTransport } from '@lamersv/logger';

// Conecta transports (console + arquivo) e ajusta nome/nível
Logger
  .setName('meu-servico')
  .setLevel('info')
  .addTransport(new ConsoleTransport('meu-servico'))
  .addTransport(new FileTransport({
    saveOnFile: true,
    saveOnError: true,
    outputPath: './logs',
    filename: 'app',
    errorFilename: 'error'
  }));

Logger.info('Servidor iniciado', { port: 3000 });
Logger.warn('Cache miss', { key: 'users:42' });
Logger.error('Erro não tratado', new Error('boom'));

// Limpa os arquivos de log quando necessário
Logger.clear('log');   // ou 'error'
```

## Visão geral da API

### Instâncias
- `Logger`: singleton pronto para uso.
- `new CustomLogger(config?)`: crie sua própria instância e pipeline.

### Métodos de log
`error`, `warn`, `info`, `debug`, `trace` — aceitam mensagem e metadados/args opcionais. Erros podem incluir stack trace (configurável).

```ts
import { CustomLogger, ConsoleTransport } from '@lamersv/logger';

const appLog = new CustomLogger()
  .setName('api')
  .setLevel('debug')
  .addTransport(new ConsoleTransport('api'));

appLog.debug('Request recebida', { path: '/health' });
appLog.error('Falha no DB', { err: new Error('timeout') });
```

### Configuração (campos principais)

O logger e os transports embutidos utilizam um objeto **config** (campos a seguir foram inferidos dos tipos/código-fonte):

- `name?: string` – nome do serviço/namespace impresso em cada linha.  
- `minLevel?: 'error' | 'warn' | 'info' | 'debug' | 'trace'` – nível mínimo a registrar.  
- `colorize?: boolean` – usa cores ANSI no console.  
- `format?: 'text' | 'json'` – formato da linha nos transports que suportam.  
- `showStackOnError?: boolean` – imprime `error.stack` quando disponível.  
- **Opções de arquivo** (usadas pelo `FileTransport`):  
  - `saveOnFile?: boolean` – habilita escrita em arquivo.  
  - `saveOnError?: boolean` – grava erros em arquivo separado.  
  - `outputPath?: string` – diretório para os arquivos de log.  
  - `filename?: string` – base do nome para logs gerais (ex.: `app.log`).  
  - `errorFilename?: string` – base do nome para erros (ex.: `error.log`).  
  - `maxFileSize?`, `fileLimit?` – disponíveis nos tipos para políticas de rotação (dependem da implementação).

> As constantes de cor são fornecidas pelo enum `LogColor` e usadas internamente no transport de console.

### Transports

- `ConsoleTransport(name, minLevel?, namespacePadding?, showStackOnError?)`  
  Escreve linhas legíveis e coloridas com timestamp e rótulo do nível. Respeita o `minLevel` e flags de formatação do logger.

- `FileTransport(config)`  
  Acrescenta linhas em arquivos `*.log` (via `appendFileSync`), removendo códigos ANSI. O método `Logger.clear(type)` trunca o arquivo correspondente (`'log'` ou `'error'`).

### Utilidades e tipos

- `dateFormatted(format?: 'simple' | 'iso' | 'locale')` – formata a data/hora para uso em logs.  
- Tipos exportados: `LogColor`, `LogConfig`, `LogLevelConfig`, `LogLevelType`, `LogTransport`, `LogMetadata`, `FileType` — para suporte completo em TypeScript.

## Exemplos

**Saída em JSON para logs estruturados**

```ts
import { CustomLogger, ConsoleTransport } from '@lamersv/logger';

const jsonLog = new CustomLogger({ format: 'json' })
  .addTransport(new ConsoleTransport('service-json'));

jsonLog.info('user.login', { userId: 42, success: true });
```

**Arquivo separado para erros**

```ts
import { Logger, FileTransport } from '@lamersv/logger';

Logger.addTransport(new FileTransport({
  saveOnFile: true,
  saveOnError: true,
  outputPath: './logs',
  filename: 'app',
  errorFilename: 'error'
}));

Logger.error('payment.fail', { orderId: 'A-1001' });
```

## Mapa de exports

```json
{
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.js",
      "default": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  }
}
```

**Source exports:**

```ts
// src/index.ts
export { LogColor, LogConfig, LogLevelConfig, LogLevelType, LogTransport, LogMetadata, FileType } from './types';
export { ConsoleTransport } from './transports/console-transport';
export { FileTransport } from './transports/file-transport';
export { dateFormatted } from './utils/date-format';
export { CustomLogger, Logger } from './logger';
```

## Licença

MIT. Consulte o arquivo de licença no repositório oficial. [LICENSE](./LICENSE)