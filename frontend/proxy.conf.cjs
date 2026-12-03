const fs = require('node:fs');
const path = require('node:path');

const arquivo = path.join(__dirname, '..', 'backend', '.env');
const ambiente = fs.existsSync(arquivo) ? fs.readFileSync(arquivo, 'utf8') : '';
const porta = process.env.PORT || ambiente.match(/^\s*PORT\s*=\s*["']?(\d+)/m)?.[1] || '3000';

module.exports = {
  '/api': { target: 'http://127.0.0.1:' + porta }
};
