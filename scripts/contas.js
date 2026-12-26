// ================= CONTAS =================
// Só contas, sem ligação à página (os campos são lidos em calculo.js). Testadas em testes/contas.test.js.
//
// "compra" é um objeto com: preco, venda, apoio ("nenhum", "fundo" ou "social"), pct, eletrico,
// credito (true/false), entrada, meses e tan.

export const LIMITE_FUNDO = 38500; // preço máximo para ter o apoio do Fundo Ambiental
const VALOR_FUNDO = 4000;
const IVA = 1.23;

export const semIva = preco => preco / IVA;

export function valorApoio(compra) {
  if (!compra.eletrico) return 0;
  if (compra.apoio === "fundo") return compra.preco > LIMITE_FUNDO ? 0 : Math.min(VALOR_FUNDO, compra.preco);
  if (compra.apoio === "social") return semIva(compra.preco) * compra.pct / 100;
  return 0;
}

// Crédito com prestações iguais (sistema francês). Devolve null a pronto ou se não há nada a financiar.
export function valorCredito(compra, emFalta) {
  const financiado = Math.max(0, emFalta - compra.entrada);
  if (!compra.credito || financiado <= 0) return null;
  const { meses } = compra;
  const taxaMes = compra.tan / 100 / 12;
  const prestacao = taxaMes ? financiado * taxaMes / (1 - Math.pow(1 + taxaMes, -meses)) : financiado / meses;
  return { financiado, meses, taxaMes, prestacao, juros: prestacao * meses - financiado };
}

// Juros pagos nos primeiros anos do crédito
export function jurosAte(cred, anos) {
  if (!cred) return 0;
  const n = Math.min(cred.meses, anos * 12);
  if (n >= cred.meses || !cred.taxaMes) return cred.juros;
  const fator = Math.pow(1 + cred.taxaMes, n);
  const divida = cred.financiado * fator - cred.prestacao * (fator - 1) / cred.taxaMes;
  return cred.prestacao * n - (cred.financiado - divida);
}

// O que a troca tem de pagar: preço − apoio − venda do carro atual + juros
export function investir(compra) {
  const apoio = valorApoio(compra);
  const emFalta = compra.preco - apoio - compra.venda;
  const cred = valorCredito(compra, emFalta);
  return { apoio, emFalta, cred, total: emFalta + (cred ? cred.juros : 0) };
}

// Preço mais alto (de 100 em 100 €) que se paga nesse número de anos, ou null se não houver poupança
export function precoMaximo(compra, poupanca, anos) {
  if (poupanca <= 0) return null;
  const cabe = centenas => investir({ ...compra, preco: centenas * 100 }).total <= poupanca * anos;

  // Acima do limite do Fundo Ambiental o apoio acaba e o investimento dá um salto: procura-se de cada lado
  let baixo = 0;
  let alto = LIMITE_FUNDO / 100;
  if (cabe(alto + 1)) {
    baixo = alto + 1;
    alto = baixo * 2;
    while (cabe(alto) && alto < 1e9) [baixo, alto] = [alto, alto * 2];
  } else if (cabe(alto)) {
    return LIMITE_FUNDO;
  }
  while (alto - baixo > 1) {
    const meio = Math.floor((baixo + alto) / 2);
    if (cabe(meio)) baixo = meio;
    else alto = meio;
  }
  return baixo * 100;
}

// Km por ano (de 100 em 100) a partir dos quais a troca se paga nesse número de anos.
// poupa100: quanto o carro novo poupa por 100 km; poupaFixo: quanto poupa por ano nos custos fixos.
// Devolve null se fazer mais km não ajuda.
export function kmMinimos(poupa100, poupaFixo, investimento, anos) {
  if (poupa100 <= 0) return null;
  const km = (Math.max(0, investimento) / anos - poupaFixo) / poupa100 * 100;
  return Math.max(0, Math.ceil(km / 100 - 1e-9) * 100);
}

// Quanto um carro perde de valor ao fim de alguns anos, com uma percentagem fixa por ano
export function perdaValor(valor, pct, anos) {
  return valor * (1 - Math.pow(1 - Math.min(100, pct) / 100, anos));
}
