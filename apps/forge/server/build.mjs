// Prépare dist/ pour Netlify : seuls les fichiers de l'app sont publiés (pas le code du serveur).
import { cpSync, rmSync, mkdirSync } from 'fs';
const items = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons', 'lib'];
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const it of items) cpSync(it, `dist/${it}`, { recursive: true });
console.log(`dist/ prêt : ${items.join(', ')}`);
