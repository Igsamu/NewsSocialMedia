const fs = require('fs');

const targetPath = './src/environments/environment.ts';

const envConfigFile = `export const environment = {
  production: true,
  testUser: '${process.env.TESTUSER || ''}',
  passwordUser: '${process.env.PASSWORDUSER || ''}'
};
`;

// Creamos la carpeta si no existe y escribimos el archivo
fs.mkdirSync('./src/environments', { recursive: true });
fs.writeFileSync(targetPath, envConfigFile);

console.log(`Archivo de entorno generado correctamente en ${targetPath}`);