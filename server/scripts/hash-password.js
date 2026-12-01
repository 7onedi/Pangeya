import bcrypt from 'bcryptjs';

const pw = process.argv[2];
if (!pw) {
  console.error('Usage: npm run hash-password -- "<password>"');
  process.exit(1);
}
// $ у .env/compose екранується як $$
console.log(`ADMIN_PASSWORD_HASH='${bcrypt.hashSync(pw, 12)}'`);
