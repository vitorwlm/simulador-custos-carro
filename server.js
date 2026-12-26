// Servidor simples para correr o site no teu computador (Node 22.9+, sem instalar nada).
// Arrancar com:  npm start
// Mostra o site em http://localhost:3000

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORTA = 3000;

// Só estes tipos de ficheiro são servidos (nunca ficheiros escondidos, o server.js, etc.)
const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".json": "application/json",
};

http.createServer((req, res) => {
  // Ficheiros do site (index.html, styles/, scripts/, fontes/, imagens/)
  const ficheiro = req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0].slice(1));
  const caminho = path.join(__dirname, ficheiro);
  const escondido = ficheiro.split(/[\\/]/).some(parte => parte.startsWith("."));
  const tipo = TIPOS[path.extname(caminho)];

  if (!caminho.startsWith(__dirname + path.sep) || escondido || !tipo || ficheiro === "server.js") {
    res.writeHead(404);
    res.end("Não encontrado");
    return;
  }

  fs.readFile(caminho, (erro, conteudo) => {
    if (erro) {
      res.writeHead(404);
      res.end("Não encontrado");
      return;
    }
    // no-cache: o browser confirma sempre se o ficheiro mudou (assim as alterações aparecem logo)
    res.writeHead(200, { "Content-Type": tipo, "Cache-Control": "no-cache" });
    res.end(conteudo);
  });
}).listen(PORTA, "localhost", () => console.log("Abre http://localhost:" + PORTA));
