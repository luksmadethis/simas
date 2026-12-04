// pega o script do jogo (public/jogos/simasball/index.html) e transforma num módulo que roda no servidor
// com um "navegador de mentira" (document, window...). Assim o servidor usa EXATAMENTE a mesma física do jogo.
import fs from 'fs';
const html = fs.readFileSync(new URL('../public/jogos/simasball/index.html', import.meta.url), 'utf8');
const blocos = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const codigo = blocos.sort((a, b) => b.length - a.length)[0];
const nomes = ['document', 'window', 'localStorage', 'Audio', 'AudioContext', 'requestAnimationFrame', 'addEventListener', 'innerWidth', 'innerHeight', 'devicePixelRatio', 'matchMedia', 'Peer', 'Worker', 'firebase', 'YT', 'fetch', 'open', 'WebSocket'];
const extra = fs.readFileSync(new URL('./src/servidor-extra.js', import.meta.url), 'utf8');
const saida = `// GERADO por gerar.mjs, não editar\nexport function criaJogo(G) {\n  const { ${nomes.join(', ')} } = G;\n${codigo}\n${extra}\n}\n`;
fs.writeFileSync(new URL('./src/jogo.js', import.meta.url), saida);
console.log('jogo.js gerado:', saida.length, 'bytes');
