// pm2: один процес API. Запуск/перезапуск робить deploy/remote-deploy.sh.
// Змінні середовища підхоплюються з файлу (Node >= 20.6, --env-file), шлях можна змінити через ENV_FILE.
const os = require('node:os');
const path = require('node:path');

const envFile = process.env.ENV_FILE || path.join(os.homedir(), 'pangeya', 'server.env');

module.exports = {
  apps: [
    {
      name: 'pangeya-api',
      script: 'src/index.js',
      cwd: __dirname,
      node_args: `--env-file=${envFile}`,
      // HOST: слухаємо лише локальний інтерфейс, назовні API виходить тільки через nginx.
      // TRUST_PROXY=loopback: перед сервером nginx на цьому ж хості, тож справжній IP береться з X-Forwarded-For.
      env: { NODE_ENV: 'production', HOST: '127.0.0.1', TRUST_PROXY: 'loopback' },
      exec_mode: 'fork',
      instances: 1,
      // Сервер ділить VPS з іншими сайтами. Ліміт з запасом на обробку фото (sharp), при перевищенні pm2 перезапустить процес
      max_memory_restart: '300M',
      autorestart: true,
      min_uptime: '10s',
      max_restarts: 10,
      kill_timeout: 5000,
      time: true,
    },
  ],
};
