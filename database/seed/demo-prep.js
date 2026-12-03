import { fileURLToPath } from 'node:url';
import argon2 from 'argon2';
import dotenv from 'dotenv';
import pg from 'pg';
import { DemoPrepConflictError, applyDemoPrep, passwordConflicts, planDemoPrep, verifyDemoPrep } from './demoPrep.js';

// FINAL-05: insert-only demo data preparation. Default is a dry-run; --apply writes; --verify is read-only.
// The connection string and the password are never printed. See docs/final-delivery/demo-data-preparation.md.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');
const verify = args.has('--verify');
const describe = items => items.map(item => `${item.kind} ${item.key}`).join('; ') || 'none';

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const password = process.env.DEMO_HOST_PASSWORD;
  const passwordHash = password && password !== 'REPLACE_WITH_A_LOCAL_DEMO_PASSWORD'
    ? await argon2.hash(password, { type: argon2.argon2id }) : undefined;
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
  const client = await pool.connect();
  try {
    if (verify) {
      const checks = await verifyDemoPrep(client);
      for (const item of checks) console.log(`${item.ok ? 'PASS' : 'FAIL'}: ${item.check}`);
      return checks.every(item => item.ok) ? 0 : 1;
    }
    if (apply) {
      const result = await applyDemoPrep(client, { passwordHash });
      console.log(`Applied: ${result.inserted.length} inserted (${describe(result.inserted)}); `
        + `${result.present.length} already present (${describe(result.present)}).`);
      return 0;
    }
    const plan = await planDemoPrep(client);
    const conflicts = [...plan.conflicts, ...passwordConflicts(plan, passwordHash)];
    console.log('Dry-run: nothing was written.');
    console.log(`Would insert: ${describe(plan.inserts)}`);
    console.log(`Already present: ${describe(plan.present)}`);
    for (const item of conflicts) console.log(`Would stop: ${item.code} ${item.message}`);
    return conflicts.length > 0 ? 1 : 0;
  } finally {
    client.release();
    await pool.end();
  }
}

main().then(code => { process.exitCode = code; }).catch(error => {
  if (error instanceof DemoPrepConflictError) {
    console.error('Stopped before writing anything:');
    for (const item of error.conflicts) console.error(`${item.code} ${item.message}`);
  } else {
    console.error(`Demo preparation failed: ${error.code || 'ERROR'}`);
  }
  process.exitCode = 1;
});
