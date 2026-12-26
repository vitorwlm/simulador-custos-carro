// ================= IUC (imposto único de circulação) =================
// Tabelas da categoria B (carros matriculados desde julho de 2007), valores de 2026.
// Todos os carros da base de dados são de 2011 ou depois, por isso as outras categorias não são precisas.
// Confirmar todos os anos no Portal das Finanças: Código do IUC (artigos 7.º e 10.º) e adicional do gasóleo.

export const ANO_TABELAS = 2026;

// [até quantos cc, taxa, adicional do gasóleo]
const CILINDRADA = [
  [1250, 31.77, 5.02],
  [1750, 63.74, 10.07],
  [2500, 127.35, 20.12],
  [Infinity, 435.84, 68.85],
];

// [até quantos g/km no teste NEDC, no teste WLTP, taxa, adicional para matrículas desde 2017]
const CO2 = [
  [120, 140, 65.15, 0],
  [180, 205, 97.63, 0],
  [250, 260, 212.04, 31.77],
  [Infinity, Infinity, 363.25, 63.74],
];

const COEFICIENTE = 1.15; // matrículas de 2010 ou depois

// Gramas de CO2 por km por cada 1 L/100 km
const CO2_POR_LITRO = { diesel: 26.5, outros: 23.2 };

export function iucComCo2(combustivel, cc, co2, teste, ano) {
  if (combustivel === "electric") return 0; // isentos
  const motor = CILINDRADA.find(escalao => cc <= escalao[0]);
  const emissoes = CO2.find(escalao => co2 <= escalao[teste === "WLTP" ? 1 : 0]);
  const total = (motor[1] + emissoes[2] + (ano >= 2017 ? emissoes[3] : 0)) * COEFICIENTE;
  return Math.round((total + (combustivel === "diesel" ? motor[2] : 0)) * 100) / 100;
}

// Versão dos dados ([combustível, cc, kW, consumo, teste]): o CO2 é estimado pelo consumo oficial
export function iuc([combustivel, cc, , consumo, teste], ano) {
  return iucComCo2(combustivel, cc, consumo * (CO2_POR_LITRO[combustivel] || CO2_POR_LITRO.outros), teste, ano);
}
