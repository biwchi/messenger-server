# messenger-server

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run main.ts
```

This project was created using `bun init` in bun v1.2.18. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

## Transactions (automatic “current tx”)

This repo includes `PgTransactionContext` + `PgUnitOfWork` so repositories can
automatically use a transaction when executed inside `uow.transaction(...)`.

Example (no need to pass `tx` into repositories):

```ts
import { db, PgTransactionContext, PgUnitOfWork } from './src/infrastructure/db/postgres';
import { PgUserRepository } from './src/infrastructure/db/postgres/repositories';

const txContext = new PgTransactionContext();
const uow = new PgUnitOfWork(db, txContext);
const users = new PgUserRepository(db, txContext);

await uow.transaction(async () => {
  // All awaits inside here will transparently use the current transaction.
  await users.findOrCreateByPhone('+15551234567');
  await users.create(User.create({ phone: '+15557654321' }));
});
```
