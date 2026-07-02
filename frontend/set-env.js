const fs = require('fs');
const path = require('path');

const baseDir = fs.existsSync('./frontend') ? './frontend/' : './';

const targetPath = path.join(baseDir, 'src/environments/environment.ts');
const dirPath = path.join(baseDir, 'src/environments');

const envConfigFile = `export const environment = {
  production: true,
  testUser: '${process.env.TESTUSER || ''}',
  passwordUser: '${process.env.PASSWORDUSER || ''}'
};
`;

fs.mkdirSync(dirPath, { recursive: true });
fs.writeFileSync(targetPath, envConfigFile);