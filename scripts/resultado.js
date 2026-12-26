// ================= RESULTADO =================
// Junta tudo: conclusão, mostrador, crédito, tabela e gráfico.

import { num, euros, decimal, eurosRedondos } from "./formatar.js";
import { local, t } from "./idiomas.js";
import { custos, custo100, anosComparar, lerCompra, notaCredito, notaApoio } from "./calculo.js";
import { investir, jurosAte, precoMaximo, kmMinimos, perdaValor } from "./contas.js";
import { desenharGrafico } from "./grafico.js";

export function calcular() {
  const km = num("km-ano");
  const atual = custos("atual", km);
  const novo = custos("novo", km);
  const poupanca = atual.total - novo.total;
  const prazo = anosComparar();
  const compra = lerCompra();
  // Com crédito, os juros também fazem parte do que a troca tem de pagar
  const { apoio, cred, total: investimento } = investir(compra);
  notaApoio(compra);
  notaCredito(compra, cred);

  // Conclusão
  let veredito;
  let anos = null;

  if (poupanca <= 0) {
    veredito = {
      tipo: "mau",
      titulo: t("Não compensa"),
      texto: t("O carro novo custa mais {v} por ano a manter. Só pelos custos, a troca nunca se paga.", { v: "<strong>" + euros(-poupanca) + "</strong>" }),
    };
  } else if (investimento <= 0) {
    anos = 0;
    veredito = {
      tipo: "bom",
      titulo: t("Compensa já"),
      texto: t("A venda do teu carro cobre a compra e ainda poupas {v} por ano.", { v: "<strong>" + euros(poupanca) + "</strong>" }),
    };
  } else {
    anos = investimento / poupanca;
    veredito = {
      tipo: anos > 10 ? "medio" : "bom",
      titulo: t(anos > 10 ? "Compensa, mas demora" : "Compensa"),
      texto: t("Poupas {v} por ano.", { v: "<strong>" + euros(poupanca) + "</strong>" }) + " " +
        t("O investimento de {v}", { v: "<strong>" + euros(investimento) + "</strong>" }) +
        (cred && cred.juros > 0 ? t(" (inclui {v} de juros)", { v: euros(cred.juros) }) : "") +
        (apoio ? t(", já com o apoio de {v},", { v: euros(apoio) }) : "") +
        t(" fica pago ao fim de {n} anos.", { n: decimal(anos) }),
    };
  }

  document.getElementById("resultado").innerHTML = `
    <h2 class="resultado__titulo">${t("Tempo até a troca se pagar")}</h2>
    ${mostrador(anos, veredito.tipo)}
    <div class="veredito veredito--${veredito.tipo}">
      <h3 class="veredito__titulo">${veredito.titulo}</h3>
      <p class="veredito__texto">${veredito.texto}</p>
    </div>
    ${limites(compra, atual, novo, km, investimento, anos, prazo)}
    ${mensal(atual, novo, cred)}
    ${cred ? blocoCredito(cred, poupanca) : ""}
    ${tabela(atual, novo)}
    ${custoTotal(compra, atual, novo, apoio, cred, prazo)}`;

  desenharGrafico(atual, novo, investimento, anos);

  // Barra de resumo (telemóveis)
  const resumo = document.getElementById("resumo");
  resumo.style.setProperty("--cor-veredito", "var(--" + veredito.tipo + ")");
  document.getElementById("resumo-texto").textContent =
    anos ? t("{titulo}: {n} anos", { titulo: veredito.titulo, n: decimal(anos) }) : veredito.titulo;

  // Leitores de ecrã: só anuncia quando a conclusão muda
  const anuncio = document.getElementById("anuncio");
  if (anuncio.textContent !== veredito.titulo) anuncio.textContent = veredito.titulo;
}

// Bloco do resultado com a prestação e o efeito no orçamento de cada mês
function blocoCredito(cred, poupanca) {
  const diferenca = poupanca / 12 - cred.prestacao;
  const efeito = diferenca >= 0
    ? t("ficas com mais {v} por mês", { v: "<strong>" + euros(diferenca) + "</strong>" })
    : t("gastas mais {v} por mês", { v: "<strong>" + euros(-diferenca) + "</strong>" });
  return `
    <div class="credito">
      <div class="credito__item"><span>${t("Prestação")}</span><strong>${euros(cred.prestacao)}</strong><small>${t("por mês, durante {n} meses", { n: cred.meses })}</small></div>
      <div class="credito__item"><span>${t("Juros no total")}</span><strong>${euros(cred.juros)}</strong><small>${t("sobre {v}", { v: euros(cred.financiado) })}</small></div>
      <p class="credito__nota">${t("Enquanto pagas o crédito, os custos do carro baixam {c} por mês e pagas {p} de prestação: {efeito}.", { c: euros(Math.max(0, poupanca) / 12), p: euros(cred.prestacao), efeito: efeito })}</p>
    </div>`;
}

// O que teria de mudar (preço ou km) para a troca se pagar no prazo escolhido
function limites(compra, atual, novo, km, investimento, anos, prazo) {
  const poupanca = atual.total - novo.total;
  const poupa100 = custo100("atual") - custo100("novo");
  const poupaFixo = poupanca - km / 100 * poupa100;
  const preco = precoMaximo(compra, poupanca, prazo);
  const kmAno = kmMinimos(poupa100, poupaFixo, investimento, prazo);
  const jaPaga = anos !== null && anos <= prazo;

  const linha = (nome, valor, nota) => `
      <div class="credito__item"><span>${t(nome)}</span><strong>${valor}</strong><small>${t(nota)}</small></div>`;
  return `
    <div class="credito limites">
      <h3 class="limites__titulo">${t(prazo === 1 ? "Para a troca se pagar em 1 ano" : "Para a troca se pagar em {n} anos", { n: prazo })}</h3>
      ${linha("Preço máximo", preco === null ? "–" : eurosRedondos(preco),
        preco === null ? "com estes custos por ano, nenhum preço chega" : "com os km que fazes")}
      ${linha("Mínimo de km por ano", kmAno === null ? "–" : kmAno.toLocaleString(local()) + " km",
        kmAno === null ? "fazer mais km não ajuda: o carro novo não gasta menos por km" : "com o preço que indicaste")}
      ${jaPaga ? `<p class="credito__nota">${t("Já se paga nesse prazo. Estes valores são a margem que tens.")}</p>` : ""}
    </div>`;
}

// Tudo o que cada carro custa no prazo escolhido, contando o que perde de valor
function custoTotal(compra, atual, novo, apoio, cred, prazo) {
  const linhas = {
    "Custos de uso": [atual.total * prazo, novo.total * prazo],
    "Desvalorização": [perdaValor(compra.venda, num("desvalorizacao-atual"), prazo), perdaValor(compra.preco, num("desvalorizacao-novo"), prazo)],
  };
  if (cred) linhas["Juros pagos"] = [0, jurosAte(cred, prazo)];
  if (apoio) linhas["Apoio à compra"] = [0, -apoio];
  const [totalAtual, totalNovo] = [0, 1].map(i => Object.values(linhas).reduce((soma, valores) => soma + valores[i], 0));

  const valor = v => v ? (v < 0 ? "−" : "") + eurosRedondos(Math.abs(v)) : "–";
  const diferenca = Math.round(totalAtual - totalNovo);
  const frase = diferenca > 0 ? "Trocar sai {v} mais barato do que ficar com o carro atual."
    : diferenca < 0 ? "Trocar sai {v} mais caro do que ficar com o carro atual."
    : "Trocar ou ficar com o carro atual custa o mesmo.";
  return `
    <table class="comparar comparar--mensal">
      <caption>${t(prazo === 1 ? "Custo total em 1 ano" : "Custo total em {n} anos", { n: prazo })}</caption>
      <thead>
        <tr>
          <th scope="col"><span class="so-leitor">${t("Custo")}</span></th>
          <th scope="col" class="col-atual">${t("Atual")}</th>
          <th scope="col" class="col-novo">${t("Novo")}</th>
        </tr>
      </thead>
      <tbody>${Object.keys(linhas).map(nome => `
        <tr>
          <th scope="row">${t(nome)}</th>
          <td>${valor(linhas[nome][0])}</td>
          <td>${valor(linhas[nome][1])}</td>
        </tr>`).join("")}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">${t("Total")}</th>
          <td class="col-atual">${eurosRedondos(totalAtual)}</td>
          <td class="col-novo">${eurosRedondos(totalNovo)}</td>
        </tr>
      </tfoot>
    </table>
    <p class="dica"><strong>${t(frase, { v: eurosRedondos(Math.abs(diferenca)) })}</strong> ${t("Aqui conta o valor que os carros ainda têm no fim. O tempo até a troca se pagar, em cima, não conta com a venda do carro novo.")}</p>`;
}

// Mostrador semicircular, de 0 a 20 anos (como os do tablier)
function mostrador(anos, tipo) {
  const MAX = 20, cx = 120, cy = 120, r = 100;

  function ponto(v) {
    const a = Math.PI * (1 - Math.min(v, MAX) / MAX);
    return [(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)];
  }
  function arco(de, ate) {
    const [x1, y1] = ponto(de), [x2, y2] = ponto(ate);
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
  }

  const valor = tipo === "mau" ? MAX : anos;
  const [mx, my] = ponto(valor);
  const cor = "var(--" + tipo + ")";

  let svg = `<path d="${arco(0, 10)}" fill="none" style="stroke:var(--bom)" stroke-opacity=".22" stroke-width="14" />`;
  svg += `<path d="${arco(10, MAX)}" fill="none" style="stroke:var(--medio)" stroke-opacity=".22" stroke-width="14" />`;
  if (valor > 0) svg += `<path d="${arco(0, valor)}" fill="none" style="stroke:${cor}" stroke-width="14" stroke-linecap="round" />`;
  svg += `<circle cx="${mx}" cy="${my}" r="10" style="fill:var(--superficie);stroke:${cor}" stroke-width="4" />`;

  const numero = tipo === "mau" ? "∞" : decimal(anos);
  const legenda = t(tipo === "mau" ? "nunca se paga" : "anos");

  return `
    <div class="mostrador">
      <svg viewBox="0 0 240 132" aria-hidden="true">${svg}</svg>
      <div class="mostrador__valor"><strong>${numero}</strong><span>${legenda}</span></div>
      <div class="mostrador__escala"><span>0</span><span>10</span><span>${t("20+ anos")}</span></div>
    </div>`;
}

// Quanto sai por mês em combustível/energia e, com crédito, a prestação
function mensal(atual, novo, cred) {
  const energiaAtual = atual.linhas["Energia"] / 12;
  const energiaNovo = novo.linhas["Energia"] / 12;
  const prestacao = cred ? cred.prestacao : 0;
  const linhaPrestacao = cred ? `
        <tr>
          <th scope="row">${t("Prestação")}</th>
          <td>–</td>
          <td>${euros(prestacao)}</td>
        </tr>` : "";

  return `
    <table class="comparar comparar--mensal">
      <caption>${t(cred ? "Por mês: combustível + prestação" : "Por mês: combustível")}</caption>
      <thead>
        <tr>
          <th scope="col"><span class="so-leitor">${t("Custo")}</span></th>
          <th scope="col" class="col-atual">${t("Atual")}</th>
          <th scope="col" class="col-novo">${t("Novo")}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">${t("Combustível / energia")}</th>
          <td>${euros(energiaAtual)}</td>
          <td>${euros(energiaNovo)}</td>
        </tr>${linhaPrestacao}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">${t("Total por mês")}</th>
          <td class="col-atual">${euros(energiaAtual)}</td>
          <td class="col-novo">${euros(energiaNovo + prestacao)}</td>
        </tr>
      </tfoot>
    </table>`;
}

// Tabela com os custos dos dois carros lado a lado
function tabela(atual, novo) {
  function diferenca(v) {
    const classe = v > 0.5 ? "positivo" : v < -0.5 ? "negativo" : "";
    const sinal = v > 0.5 ? "+" : v < -0.5 ? "−" : "";
    return `<td class="${classe}">${sinal}${eurosRedondos(Math.abs(v))}</td>`;
  }

  const linhas = Object.keys(atual.linhas).map(nome => `
    <tr>
      <th scope="row">${t(nome === "Energia" ? "Combustível / energia" : nome)}</th>
      <td>${eurosRedondos(atual.linhas[nome])}</td>
      <td>${eurosRedondos(novo.linhas[nome])}</td>
      ${diferenca(atual.linhas[nome] - novo.linhas[nome])}
    </tr>`).join("");

  return `
    <table class="comparar">
      <caption class="so-leitor">${t("Custos por ano de cada carro e quanto poupas")}</caption>
      <thead>
        <tr>
          <th scope="col"><span class="so-leitor">${t("Custo")}</span></th>
          <th scope="col" class="col-atual">${t("Atual")}</th>
          <th scope="col" class="col-novo">${t("Novo")}</th>
          <th scope="col" class="col-dif">${t("Poupas")}</th>
        </tr>
      </thead>
      <tbody>${linhas}</tbody>
      <tfoot>
        <tr>
          <th scope="row">${t("Total por ano")}</th>
          <td class="col-atual">${eurosRedondos(atual.total)}</td>
          <td class="col-novo">${eurosRedondos(novo.total)}</td>
          ${diferenca(atual.total - novo.total)}
        </tr>
      </tfoot>
    </table>`;
}
