// Testes das contas. Correr com:  npm test

const test = require("node:test");
const assert = require("node:assert/strict");

const perto = (a, b, folga = 0.01) => assert.ok(Math.abs(a - b) <= folga, a + " devia ser " + b);
const COMPRA = { preco: 30000, venda: 5000, apoio: "nenhum", pct: 80, eletrico: true, credito: false, entrada: 0, meses: 84, tan: 7 };

test("IUC", async function () {
  const { iuc, iucComCo2 } = await import("../scripts/iuc.js");
  assert.equal(iucComCo2("gasoline", 1400, 125, "NEDC", 2016), 185.58); // exemplo publicado
  assert.equal(iucComCo2("diesel", 1600, 110, "NEDC", 2015), 158.29); // (63,74 + 65,15) × 1,15 + 10,07
  assert.equal(iucComCo2("gasoline", 3000, 261, "WLTP", 2020), 992.25); // com o adicional de CO2
  assert.equal(iucComCo2("gasoline", 1250, 140, "WLTP", 2020), 111.46);
  assert.equal(iucComCo2("gasoline", 1251, 141, "WLTP", 2020), 185.58);
  assert.equal(iucComCo2("gasoline", 2000, 200, "NEDC", 2017) > iucComCo2("gasoline", 2000, 200, "NEDC", 2016), true);
  assert.equal(iuc(["electric", 0, 100, 16, "WLTP"], 2023), 0);
  assert.equal(iuc(["gasoline", 1000, 74, 5.5, "WLTP"], 2022), 111.46);
});

test("consumo real", async function () {
  const { consumoReal } = await import("../scripts/consumo-real.js");
  assert.equal(consumoReal(["gasoline", 1200, 74, 5, "WLTP"], 2022), 6.1);
  assert.equal(consumoReal(["hev", 1500, 68, 5, "WLTP"], 2022), 6.1);
  assert.equal(consumoReal(["diesel", 1600, 81, 5, "WLTP"], "2020"), 5.9);
  assert.equal(consumoReal(["diesel", 1600, 81, 4, "NEDC"], "2015"), 5.6);
  assert.equal(consumoReal(["diesel", 1600, 81, 4, "NEDC"], "2019"), 5.6);
  assert.equal(consumoReal(["hybrid", 1600, 81, 1.4, "WLTP"], 2022), null);
  assert.equal(consumoReal(["electric", 0, 100, 16, "WLTP"], 2022), null);
});

test("crédito e apoios", async function () {
  const { investir, jurosAte, valorApoio } = await import("../scripts/contas.js");
  assert.equal(investir(COMPRA).total, 25000);
  const { cred, total } = investir({ ...COMPRA, credito: true });
  perto(total, 31694.63); // o valor que o site já mostrava
  let divida = cred.financiado, juros = 0;
  for (let mes = 0; mes < 36; mes++) {
    const j = divida * cred.taxaMes;
    juros += j;
    divida -= cred.prestacao - j;
  }
  perto(jurosAte(cred, 3), juros);
  perto(jurosAte(cred, 7), cred.juros);
  perto(jurosAte(cred, 15), cred.juros);
  assert.equal(jurosAte(null, 5), 0);
  perto(investir({ ...COMPRA, credito: true, tan: 0 }).cred.juros, 0);
  assert.equal(valorApoio({ ...COMPRA, apoio: "fundo" }), 4000);
  assert.equal(valorApoio({ ...COMPRA, apoio: "fundo", preco: 38501 }), 0);
  assert.equal(valorApoio({ ...COMPRA, apoio: "fundo", eletrico: false }), 0);
});

test("preço máximo: paga-se nesse prazo, e mais 100 € já não", async function () {
  const { investir, precoMaximo } = await import("../scripts/contas.js");
  for (const apoio of ["nenhum", "fundo", "social"]) for (const credito of [false, true]) for (const poupanca of [1, 1512.5, 3600, 3900, 4500, 20000]) {
    const compra = { ...COMPRA, apoio, credito };
    const preco = precoMaximo(compra, poupanca, 8);
    const quanto = p => investir({ ...compra, preco: p }).total;
    assert.ok(quanto(preco) <= poupanca * 8, apoio + " " + credito + " " + poupanca);
    assert.ok(quanto(preco + 100) > poupanca * 8, apoio + " " + credito + " " + poupanca);
  }
  assert.equal(precoMaximo(COMPRA, 0, 8), null);
  assert.ok(Number.isFinite(precoMaximo(COMPRA, 1e15, 8)));
});

test("km mínimos", async function () {
  const { kmMinimos } = await import("../scripts/contas.js");
  const km = kmMinimos(7.85, 335, 25000, 8);
  assert.ok((km / 100 * 7.85 + 335) * 8 >= 25000);
  assert.ok(((km - 100) / 100 * 7.85 + 335) * 8 < 25000);
  assert.equal(kmMinimos(0, 500, 25000, 8), null);
  assert.equal(kmMinimos(5, 500, -1000, 8), 0);
});

test("desvalorização", async function () {
  const { perdaValor } = await import("../scripts/contas.js");
  perto(perdaValor(10000, 10, 2), 1900);
  assert.equal(perdaValor(10000, 150, 2), 10000);
  assert.equal(perdaValor(10000, 0, 5), 0);
});
