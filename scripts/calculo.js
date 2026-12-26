// ================= CÁLCULO =================
// Lê os campos e escreve as notas do crédito e dos apoios. As contas estão em contas.js.

import { num, euros } from "./formatar.js";
import { t } from "./idiomas.js";
import { semIva, LIMITE_FUNDO } from "./contas.js";

// Preço médio da eletricidade: parte carregada em casa, o resto fora (campo vazio = tudo em casa)
function precoEletricidade(carro, precoCasa) {
  const campo = document.getElementById("casa-pct-" + carro);
  const casa = campo.value === "" ? 1 : Math.min(100, num(campo.id)) / 100;
  return precoCasa * casa + num("preco-fora-" + carro) * (1 - casa);
}

// Custo por 100 km. Um híbrido plug-in gasta combustível e eletricidade.
export function custo100(carro) {
  const energia = document.getElementById("energia-" + carro).value;
  const consumo = num("consumo-" + carro);
  const preco = num("preco-energia-" + carro);
  if (energia === "electric") return consumo * precoEletricidade(carro, preco);
  if (energia === "hybrid") {
    return consumo * preco + num("eletricidade-consumo-" + carro) * precoEletricidade(carro, num("preco-casa-" + carro));
  }
  return consumo * preco;
}

// Custos anuais de um carro ("atual" ou "novo"), linha a linha
export function custos(carro, km) {
  const linhas = {
    "Energia": km / 100 * custo100(carro),
    "Seguro": num("seguro-" + carro),
    "IUC": num("iuc-" + carro),
    "Manutenção": num("manutencao-" + carro),
    "Inspeção": num("inspecao-" + carro),
  };
  const total = Object.values(linhas).reduce((a, b) => a + b, 0);
  return { linhas: linhas, total: total };
}

// Quantos anos a pessoa quer ficar com o carro (campo vazio = 8)
export function anosComparar() {
  const campo = document.getElementById("anos-comparar");
  return campo.value === "" ? 8 : Math.min(20, Math.max(1, Math.round(num(campo.id))));
}

// Dados da compra, no formato que contas.js usa
export function lerCompra() {
  return {
    preco: num("preco-compra-novo"),
    venda: num("valor-venda-atual"),
    apoio: document.getElementById("apoio-novo").value,
    pct: Math.min(80, num("apoio-pct")),
    eletrico: document.getElementById("tipo-novo").dataset.energia === "eletrico",
    credito: document.getElementById("pagamento").value === "credito",
    entrada: num("entrada"),
    meses: Math.max(1, Math.round(num("prazo"))),
    tan: num("tan"),
  };
}

// Mostra os campos do crédito e a nota por baixo
export function notaCredito(compra, cred) {
  document.getElementById("credito-campos").hidden = !compra.credito;
  document.getElementById("dica-credito").textContent = !compra.credito ? ""
    : cred ? t("Vais financiar {v}. A prestação é uma estimativa: o banco pode juntar seguros e comissões (vê a TAEG).", { v: euros(cred.financiado) })
    : t("A venda do teu carro, o apoio e a entrada já pagam o carro novo: não precisas de crédito.");
}

// Nota dos apoios à compra (só para 100% elétricos)
export function notaApoio(compra) {
  const dica = document.getElementById("dica-apoio");
  document.getElementById("apoio-pct-rotulo").hidden = compra.apoio !== "social";

  if (compra.apoio === "nenhum") {
    dica.textContent = "";
  } else if (!compra.eletrico) {
    dica.textContent = t("Estes apoios são só para carros 100% elétricos.");
  } else if (compra.apoio === "social") {
    // Anunciado, ainda sem regras. A percentagem aplica-se ao preço sem IVA (23%).
    dica.textContent = t("Calculado sobre o preço sem IVA ({v}). Anunciado em outubro de 2026 para o Orçamento do Estado de 2027; as regras e o valor máximo ainda não foram publicados, por isso trata isto como uma simulação.", { v: euros(semIva(compra.preco)) });
  } else if (compra.preco > LIMITE_FUNDO) {
    dica.textContent = t("O preço passa o limite de 38 500 € (55 000 € para carros com mais de 5 lugares), por isso não há apoio.");
  } else {
    dica.textContent = t("Exige abater um carro a combustível com mais de 10 anos. A última fase fechou a 27 de julho de 2026; confirma se há nova fase no Fundo Ambiental.");
  }
}
