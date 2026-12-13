// Генерує значення для .env:
//   npm run hash-password                (пароль запитає, символи не показуються)
//   npm run hash-password -- "пароль"    (лишається в історії терміналу, краще без аргументу)
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

const readPassword = () =>
  new Promise((resolve) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) {
      let data = '';
      stdin.on('data', (chunk) => (data += chunk));
      stdin.on('end', () => resolve(data.replace(/\r?\n$/, '')));
      return;
    }
    stdout.write('Новий пароль адміна (символи не відображаються): ');
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let password = '';
    stdin.on('data', function onData(chunk) {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', onData);
          stdout.write('\n');
          return resolve(password);
        }
        if (ch === '\u0003') process.exit(130);
        if (ch === '\u007f' || ch === '\b') password = password.slice(0, -1);
        else password += ch;
      }
    });
  });

const password = process.argv[2] ?? (await readPassword());
if (password.length < 12) {
  console.error('Пароль має бути щонайменше 12 символів.');
  process.exit(1);
}

console.log('\nДодай ці два рядки в server/.env (файл не комітити!):\n');
console.log(`COOKIE_SECRET=${randomBytes(32).toString('hex')}`);
// Одинарні лапки обов'язкові: без них $2b$12$… розкривається як змінна і хеш ламається
console.log(`ADMIN_PASSWORD_HASH='${bcrypt.hashSync(password, 12)}'`);
