// ================= CONSUMO REAL =================
// Quanto os carros gastam a mais do que o consumo oficial, em média.
// WLTP: Comissão Europeia, dados lidos dos carros registados em 2022.
// NEDC: ICCT, "From Laboratory to Road" (2018), por ano de registo; depois de 2017 usa-se o último valor.
// Não há valor para plug-in (depende de quantas vezes se carrega) nem para elétricos.

const WLTP = { gasoline: 0.21, hev: 0.21, diesel: 0.17 };
const NEDC = { 2011: 0.27, 2012: 0.28, 2013: 0.33, 2014: 0.36, 2015: 0.39, 2016: 0.40, 2017: 0.39 };

// Consumo real estimado de uma versão, com uma casa decimal, ou null se não houver estimativa
export function consumoReal([combustivel, , , consumo, teste], ano) {
  if (WLTP[combustivel] === undefined) return null;
  const amais = teste === "WLTP" ? WLTP[combustivel] : NEDC[ano] ?? NEDC[2017];
  return Math.round(consumo * (1 + amais) * 10) / 10;
}
