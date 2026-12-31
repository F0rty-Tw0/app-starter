import { DatabaseSync } from 'node:sqlite';

const [path = '', sql = '', holdMs] = process.argv.slice(2);
const database = new DatabaseSync(path);

database.exec('BEGIN IMMEDIATE');
database.exec(sql);
process.stdout.write('locked');
setTimeout(() => database.exec('COMMIT'), Number(holdMs));
