// Promove um usuário já cadastrado a admin. Roda só no terminal, com acesso ao banco.
// Uso: node --env-file=.env.local scripts/promote-admin.mjs email@exemplo.com
import { MongoClient } from 'mongodb';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !process.env.MONGODB_URI) {
  console.error('Uso: node --env-file=.env.local scripts/promote-admin.mjs email@exemplo.com');
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
try {
  const users = client.db('turismo-marica').collection('users');
  const result = await users.updateOne({ email }, { $set: { role: 'admin' } });
  if (result.matchedCount === 0) {
    console.error('Usuário não encontrado. Crie a conta no site primeiro.');
    process.exitCode = 1;
  } else {
    console.log(`${email} agora é admin.`);
  }
} finally {
  await client.close();
}
