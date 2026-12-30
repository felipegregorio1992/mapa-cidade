// Insere os locais e eventos iniciais, somente em coleções vazias. Nunca apaga dados.
// Uso (Node 22.18+): node --env-file=.env.local scripts/seed.mjs
import { MongoClient } from 'mongodb';
import { touristSpots, events } from '../src/data/spots.ts';

if (!process.env.MONGODB_URI) {
  console.error('Defina MONGODB_URI no .env.local');
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
try {
  const db = client.db('turismo-marica');
  for (const [name, docs] of [['spots', touristSpots], ['events', events]]) {
    if (await db.collection(name).findOne({})) {
      console.log(`${name}: já tem dados, nada foi alterado.`);
    } else {
      await db.collection(name).insertMany(docs);
      console.log(`${name}: ${docs.length} inseridos.`);
    }
  }
} finally {
  await client.close();
}
