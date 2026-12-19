// Applies unapplied drizzle/*.sql files to the local dev D1 database (.cloudflare/state).
// The `cf d1 migrations apply --local` command needs a database id that the dev server
// doesn't expose, so this talks to the local sqlite file directly. Local dev only.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const stateDir = '.cloudflare/state/v3/d1/miniflare-D1DatabaseObject';
const files = fs.existsSync(stateDir)
	? fs.readdirSync(stateDir).filter((f) => f.endsWith('.sqlite') && f !== 'metadata.sqlite')
	: [];
if (files.length !== 1) {
	console.error(
		files.length === 0
			? 'No local database yet: start `npm run dev` and load a page once, then re-run.'
			: `Expected one local database, found ${files.length}: ${files.join(', ')}`
	);
	process.exit(1);
}

const db = new DatabaseSync(path.join(stateDir, files[0]));
db.exec('create table if not exists _local_migrations (name text primary key)');
/** @param {string} t */
const has = (t) => !!db.prepare("select 1 from sqlite_master where type='table' and name=?").get(t);
const applied = new Set(
	db
		.prepare('select name from _local_migrations')
		.all()
		.map((r) => r.name)
);

const migrations = fs
	.readdirSync('drizzle')
	.filter((f) => f.endsWith('.sql'))
	.sort();

// The first migration was applied by hand before this script existed.
if (applied.size === 0 && has('user') && migrations[0]) {
	db.prepare('insert into _local_migrations (name) values (?)').run(migrations[0]);
	applied.add(migrations[0]);
}

let count = 0;
for (const name of migrations) {
	if (applied.has(name)) continue;
	const sql = fs
		.readFileSync(path.join('drizzle', name), 'utf8')
		.replaceAll('--> statement-breakpoint', '');
	db.exec('begin');
	try {
		db.exec(sql);
		db.prepare('insert into _local_migrations (name) values (?)').run(name);
		db.exec('commit');
	} catch (e) {
		db.exec('rollback');
		throw e;
	}
	console.log('applied', name);
	count++;
}
console.log(count ? `Done (${count} applied).` : 'Already up to date.');
