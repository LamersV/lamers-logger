# @lamersv/logger

Lightweight TypeScript **logger** for Node.js with a fluent API, colorized console output, optional file persistence, and pluggable transports. Ships with a default `Logger` instance and a `CustomLogger` class so you can compose your own pipeline. Exposes utilities like `dateFormatted` and color enums through type-safe definitions.

## Installation

Published on GitHub Packages under the `@lamersv` scope. Configure your project `.npmrc` with a token that can read packages:

```
@lamersv:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Then install with your package manager:

```
npm install @lamersv/logger
```

```
yarn add @lamersv/logger
```

```
pnpm add @lamersv/logger
```

## Quick start

```ts
import { Logger, ConsoleTransport, FileTransport } from '@lamersv/logger';

// Attach transports (console + file) and set service name and level
Logger
  .setName('my-service')
  .setLevel('info')
  .addTransport(new ConsoleTransport('my-service'))
  .addTransport(new FileTransport({
    saveOnFile: true,
    saveOnError: true,
    outputPath: './logs',
    filename: 'app',
    errorFilename: 'error'
  }));

Logger.info('Server started', { port: 3000 });
Logger.warn('Cache miss', { key: 'users:42' });
Logger.error('Unhandled error', new Error('boom'));

// Clear log files when needed
Logger.clear('log');   // or 'error'
```

## API overview

### Instances
- `Logger`: a ready-to-use singleton.
- `new CustomLogger(config?)`: create your own instance and pipeline.

### Log methods
`error`, `warn`, `info`, `debug`, `trace` — each accepts a message and optional metadata/args. Errors can include stack traces (configurable).

```ts
import { CustomLogger, ConsoleTransport } from '@lamersv/logger';

const appLog = new CustomLogger()
  .setName('api')
  .setLevel('debug')
  .addTransport(new ConsoleTransport('api'));

appLog.debug('Request received', { path: '/health' });
appLog.error('DB failed', { err: new Error('timeout') });
```

### Configuration (selected fields)

The logger and built-in transports rely on a **config** object (fields shown here are derived from the source types):

- `name?: string` – service/namespace printed with each line.  
- `minLevel?: 'error' | 'warn' | 'info' | 'debug' | 'trace'` – minimum level to output.  
- `colorize?: boolean` – color output using ANSI codes (console).  
- `format?: 'text' | 'json'` – line format used by transports that support it.  
- `showStackOnError?: boolean` – print `error.stack` when available.  
- **File options** (used by `FileTransport`):  
  - `saveOnFile?: boolean` – enable file logging.  
  - `saveOnError?: boolean` – write error lines to a separate file.  
  - `outputPath?: string` – directory for log files.  
  - `filename?: string` – base name for general logs (e.g., `app.log`).  
  - `errorFilename?: string` – base name for error logs (e.g., `error.log`).  
  - `maxFileSize?`, `fileLimit?` – available in types for rotation policies (implementation-dependent).

> Color constants are provided by the `LogColor` enum and are used internally by the console transport.

### Transports

- `ConsoleTransport(name, minLevel?, namespacePadding?, showStackOnError?)`  
  Prints colored, human-friendly lines with timestamp and level label. Respects the logger’s `minLevel` and formatting flags.

- `FileTransport(config)`  
  Appends lines to `*.log` text files (`appendFileSync`), stripping ANSI colors. `Logger.clear(type)` truncates the respective file (`'log'` or `'error'`).

### Utilities & types

- `dateFormatted(format?: 'simple' | 'iso' | 'locale')` – format the current date for log lines.  
- `LogColor`, `LogConfig`, `LogLevelConfig`, `LogLevelType`, `LogTransport`, `LogMetadata`, `FileType` – exported type definitions for full TypeScript support.

## Examples

**JSON output for structured logs**

```ts
import { CustomLogger, ConsoleTransport } from '@lamersv/logger';

const jsonLog = new CustomLogger({ format: 'json' })
  .addTransport(new ConsoleTransport('service-json'));

jsonLog.info('user.login', { userId: 42, success: true });
```

**Separate error file**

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

## Exports map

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

## License

MIT. See the license file in the official repository. [LICENSE](./LICENSE)
