// Limpa os dados de dados/carros/ com as regras de regras-carros.js.
//   npm run limpar-carros            limpa e grava
//   npm run limpar-carros -- --ver   mostra o que mudava, sem gravar (com --detalhe, linha a linha)
// Correr outra vez não muda nada: serve também para confirmar que os dados estão certos.

const fs = require("fs");
const path = require("path");
const R = require("./regras-carros.js");

const PASTA = path.join(__dirname, "..", "dados", "carros");
const SO_VER = process.argv.includes("--ver");
const DETALHE = process.argv.includes("--detalhe");
const ORDEM = ["gasoline", "hev", "hybrid", "diesel", "electric"];

const ler = ficheiro => JSON.parse(fs.readFileSync(path.join(PASTA, ficheiro), "utf8"));
const contagem = {};
function conta(motivo, linha) {
  contagem[motivo] = (contagem[motivo] || 0) + 1;
  if (DETALHE) console.log("  " + motivo + ": " + linha.join(" "));
}

// ================= LER =================
// Cada linha fica solta: { marca, modelo, ano, v, ordem }. A ordem decide que valor fica quando há repetidos.
const listaMarcas = ler("marcas.json");
const ficheiros = {}; // nome da marca nos dados → ficheiro
const originais = Object.fromEntries(Object.entries(R.MARCAS).map(([antes, depois]) => [depois, antes]));
let linhas = [];
const modelosAntes = {};
for (const { nome, ficheiro } of listaMarcas) {
  const marca = originais[nome] || nome;
  ficheiros[marca] = ficheiro;
  const modelos = ler(ficheiro).modelos;
  modelosAntes[marca] = Object.keys(modelos).length;
  for (const modelo in modelos) for (const ano in modelos[modelo]) for (const v of modelos[modelo][ano]) {
    linhas.push({ marca, modelo, ano, v, ordem: 0 });
  }
}
const totalAntes = linhas.length;

// ================= NOMES =================
function destino(marca, texto) {
  const partes = texto.split(" > ");
  return partes.length === 2 ? partes : [marca, texto];
}

const mapa = {}; // marca → nome antigo → { marca, modelo, ordem }
for (const marca in R.JUNTAR) {
  mapa[marca] = {};
  for (const certo in R.JUNTAR[marca]) {
    const [novaMarca, modelo] = destino(marca, certo);
    R.JUNTAR[marca][certo].forEach((antigo, i) => { mapa[marca][antigo] = { marca: novaMarca, modelo, ordem: i + 1 + (novaMarca !== marca ? 100 : 0) }; });
  }
}

const antigos = fs.existsSync(path.join(PASTA, "nomes-antigos.json")) ? ler("nomes-antigos.json") : {};

linhas = linhas.filter(function (l) {
  const antes = [l.marca, l.modelo];
  if ((R.RETIRAR[l.marca] || []).includes(l.modelo)) {
    conta("nome que não identifica o carro", [...antes, l.ano, ...l.v]);
    return false;
  }
  const novo = (mapa[l.marca] || {})[l.modelo];
  if (novo) Object.assign(l, novo);
  if (l.marca === "Lexus") l.modelo = R.nomeLexus(l.modelo);
  if (l.marca !== antes[0] || l.modelo !== antes[1]) {
    const f = ficheiros[antes[0]];
    antigos[f] = antigos[f] || {};
    antigos[f][antes[1]] = [ficheiros[l.marca], l.modelo];
  }
  return true;
});

linhas = linhas.filter(function (l) {
  for (const regra of R.SEPARAR) {
    if (regra.marca !== l.marca || regra.modelo !== l.modelo || !regra.se(l.v, Number(l.ano))) continue;
    if (!regra.para) {
      conta("linha no modelo errado", [l.marca, l.modelo, l.ano, ...l.v]);
      return false;
    }
    [l.marca, l.modelo] = destino(l.marca, regra.para);
    l.ordem += 50;
    break;
  }
  return true;
});

// ================= TIPOS E VALORES =================
linhas = linhas.filter(function (l) {
  const motor = l.v.slice(0, 3).join(" ");
  const errada = [l.ano, "*"].some(function (ano) {
    const texto = [l.marca, l.modelo, ano, motor].join(" ");
    return R.ERRADAS.includes(texto) || R.ERRADAS.includes(texto + " " + l.v[3]);
  });
  if (errada) {
    conta("valor errado", [l.marca, l.modelo, l.ano, ...l.v]);
    return false;
  }
  if (R.eHibrido(l)) {
    l.v = ["hev", ...l.v.slice(1)];
  } else if (l.v[0] === "hybrid" && l.v[3] >= 5 && !R.PLUGIN_GASTADOR(l)) {
    conta("plug-in que não é plug-in", [l.marca, l.modelo, l.ano, ...l.v]);
    return false;
  }
  return true;
});

// ================= REPETIDOS =================
const grupos = {}; // marca → modelo → ano → linhas
linhas.sort((a, b) => a.ordem - b.ordem); // estável: o nome principal vem primeiro
for (const l of linhas) {
  const ano = (((grupos[l.marca] ??= {})[l.modelo] ??= {})[l.ano] ??= []);
  if (ano.some(o => o.v.slice(0, 3).join() === l.v.slice(0, 3).join())) conta("versão repetida", [l.marca, l.modelo, l.ano, ...l.v]);
  else ano.push(l);
}

// Elétricos: a mesma versão registada com a potência contínua, muito mais baixa do que a máxima
function potenciaRepetida(l, ano) {
  if (l.v[0] !== "electric" || (R.POTENCIAS_CERTAS || {})[l.marca + " " + l.modelo]?.includes(l.v[2])) return false;
  return ano.some(o => o.v[0] === "electric" && l.v[2] < 0.6 * o.v[2] && Math.abs(l.v[3] - o.v[3]) <= 0.05 * o.v[3]);
}

const marcasFinais = {};
for (const marca in grupos) for (const modelo in grupos[marca]) for (const ano in grupos[marca][modelo]) {
  const todas = grupos[marca][modelo][ano];
  const ficam = todas.filter(function (l) {
    const repetida = potenciaRepetida(l, todas);
    if (repetida) conta("elétrico repetido com potência baixa", [marca, modelo, ano, ...l.v]);
    return !repetida;
  });
  ((marcasFinais[marca] ??= {})[modelo] ??= {})[ano] = ficam.map(l => l.v)
    .sort((a, b) => ORDEM.indexOf(a[0]) - ORDEM.indexOf(b[0]) || a[2] - b[2] || a[1] - b[1]);
}

// ================= VALIDAR =================
const erros = [];
const LIMITES = { gasoline: [3, 25], hev: [3, 13], hybrid: [0.3, 10], diesel: [3, 15], electric: [9, 40] };
let totalDepois = 0;
for (const marca in marcasFinais) for (const modelo in marcasFinais[marca]) {
  if (!modelo.trim() || modelo !== modelo.trim()) erros.push(marca + ": nome de modelo inválido");
  const anos = marcasFinais[marca][modelo];
  for (const ano in anos) {
    const onde = [marca, modelo, ano].join(" ");
    if (!/^20[12]\d$/.test(ano)) erros.push(onde + ": ano inválido");
    if (!anos[ano].length) erros.push(onde + ": sem versões");
    for (const v of anos[ano]) {
      totalDepois++;
      const limite = LIMITES[v[0]];
      if (!limite) erros.push(onde + ": combustível desconhecido " + v[0]);
      else if (!(v[3] >= limite[0] && v[3] <= limite[1])) erros.push(onde + ": consumo fora do normal " + v.join(" "));
      if (!(v[2] > 0) || (v[0] === "electric") !== (v[1] === 0)) erros.push(onde + ": motor inválido " + v.join(" "));
      if (v[4] !== "NEDC" && v[4] !== "WLTP") erros.push(onde + ": teste desconhecido");
    }
  }
}
for (const f in antigos) for (const nome in antigos[f]) {
  const [ficheiro, modelo] = antigos[f][nome];
  const marca = Object.keys(ficheiros).find(m => ficheiros[m] === ficheiro);
  if (!marcasFinais[marca]?.[modelo]) erros.push("nomes-antigos: " + f + " " + nome + " aponta para um modelo que não existe");
  const antiga = Object.keys(ficheiros).find(m => ficheiros[m] === f);
  if (marcasFinais[antiga]?.[nome]) erros.push("nomes-antigos: " + f + " " + nome + " também é um nome atual");
}
const perdidas = Object.values(contagem).reduce((a, b) => a + b, 0);
if (totalAntes - perdidas !== totalDepois) erros.push("há versões que desapareceram sem motivo");

// ================= GRAVAR =================
const natural = (a, b) => a.localeCompare(b, "pt", { numeric: true });
const nomeSite = marca => R.MARCAS[marca] || marca;
const saida = {};
const marcas = Object.keys(marcasFinais).sort((a, b) => natural(nomeSite(a), nomeSite(b)));
saida["marcas.json"] = marcas.map(m => ({ nome: nomeSite(m), ficheiro: ficheiros[m] }));
saida["nomes-antigos.json"] = antigos;
for (const m of marcas) {
  const modelos = Object.fromEntries(Object.keys(marcasFinais[m]).sort(natural).map(n => [n, marcasFinais[m][n]]));
  saida[ficheiros[m]] = { marca: nomeSite(m), modelos };
}

const nModelos = marcas.reduce((n, m) => n + Object.keys(marcasFinais[m]).length, 0);
console.log("Marcas: " + listaMarcas.length + " → " + marcas.length);
console.log("Modelos: " + Object.values(modelosAntes).reduce((a, b) => a + b, 0) + " → " + nModelos);
console.log("Versões: " + totalAntes + " → " + totalDepois);
for (const motivo in contagem) console.log("  retiradas, " + motivo + ": " + contagem[motivo]);

if (erros.length) {
  console.error("\nNada foi gravado. Erros nos dados:\n" + erros.map(e => "  " + e).join("\n"));
  process.exit(1);
}

let mudados = 0;
for (const f in saida) {
  const texto = JSON.stringify(saida[f]);
  const atual = path.join(PASTA, f);
  if (fs.existsSync(atual) && fs.readFileSync(atual, "utf8") === texto) continue;
  mudados++;
  if (!SO_VER) fs.writeFileSync(atual, texto);
}
// Marcas que ficaram sem modelos (os carros passaram para a marca certa)
for (const m in ficheiros) {
  const sobra = path.join(PASTA, ficheiros[m]);
  if (saida[ficheiros[m]] || !fs.existsSync(sobra)) continue;
  mudados++;
  if (!SO_VER) fs.unlinkSync(sobra);
}
console.log(mudados ? "Ficheiros " + (SO_VER ? "que mudavam: " : "gravados: ") + mudados : "Está tudo limpo: nada a mudar.");
