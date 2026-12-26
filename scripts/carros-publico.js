// ================= ESCOLHA DO CARRO (dados europeus da EEA) =================
// Dados oficiais dos carros novos registados na UE, publicados pela Agência Europeia do Ambiente
// (licença CC BY 4.0). Estão guardados no projeto, em dados/carros/ (um ficheiro por marca),
// por isso o site não faz pedidos a mais ninguém. Os nomes e as versões foram limpos com ferramentas/limpar-carros.js.

import { t, lingua } from "./idiomas.js";
import { calcular } from "./resultado.js";
import { preencher, atualizarUnidades } from "./carros.js";
import { lerValores, aplicarValores } from "./estado.js";
import { iuc, ANO_TABELAS } from "./iuc.js";
import { consumoReal } from "./consumo-real.js";
import { decimal, euros, num } from "./formatar.js";

const PASTA = "dados/carros/";
const NOMES_COMBUSTIVEL = { gasoline: "Gasolina", hev: "Híbrido (sem ficha)", diesel: "Gasóleo", hybrid: "Híbrido plug-in", electric: "Elétrico" };

// 208 antes de 2008, A6 antes de A6 Avant
const porNome = (a, b) => a.localeCompare(b, "pt", { numeric: true });

async function ler(ficheiro) {
  try {
    const resposta = await fetch(PASTA + ficheiro);
    if (!resposta.ok) throw new Error("HTTP " + resposta.status);
    return await resposta.json();
  } catch (erro) {
    console.error("Erro ao ler os dados dos carros:", erro);
    return null;
  }
}

// [combustível, cc, kW, consumo, teste] → "1.3 L, 75 cv, Gasolina"
function rotuloVersao(v) {
  const [combustivel, cc, kw] = v;
  const cv = Math.round(kw * 1.36);
  const motor = cc ? (cc / 1000).toLocaleString(lingua === "en" ? "en-IE" : "pt-PT", { minimumFractionDigits: 1 }) + " L, " : "";
  return motor + cv + " cv (" + kw + " kW), " + t(NOMES_COMBUSTIVEL[combustivel]);
}

function ligar(carro, marcas) {
  const marca = document.getElementById("marca-" + carro);
  const modelo = document.getElementById("modelo-" + carro);
  const ano = document.getElementById("ano-" + carro);
  const versao = document.getElementById("motor-" + carro);
  const dica = document.getElementById("dica-consumo-" + carro);
  const botaoReal = document.getElementById("consumo-real-" + carro);
  const dicaIuc = document.getElementById("dica-iuc-" + carro);
  let dados = null; // ficheiro da marca escolhida
  let ultimoPedido = 0;

  // marcas é null se o ficheiro não carregou (a lista diz "Não foi possível carregar")
  preencher(marca, (marcas || []).map(m => m.ficheiro), "Escolhe a marca", marcas, f => marcas.find(m => m.ficheiro === f).nome);
  preencher(modelo, [], "Escolhe a marca primeiro");
  preencher(ano, [], "Escolhe o modelo primeiro");
  preencher(versao, [], "Escolhe o ano primeiro");

  function versoes() {
    return dados && modelo.value && ano.value ? dados.modelos[modelo.value][ano.value] : [];
  }

  // Marca → modelos. Devolve true se o ficheiro foi lido e a escolha não mudou entretanto.
  async function escolheuMarca() {
    const pedido = ++ultimoPedido;
    dica.textContent = "";
    dados = null;
    preencher(ano, [], "Escolhe o modelo primeiro");
    preencher(versao, [], "Escolhe o ano primeiro");
    if (!marca.value) {
      preencher(modelo, [], "Escolhe a marca primeiro");
      return false;
    }
    preencher(modelo, [], "A carregar…");
    const lido = await ler(marca.value);
    if (pedido !== ultimoPedido) return false;
    dados = lido;
    preencher(modelo, lido ? Object.keys(lido.modelos).sort(porNome) : [], "Escolhe o modelo", lido);
    return lido !== null;
  }
  marca.addEventListener("change", escolheuMarca);

  function escolheuModelo() {
    dica.textContent = "";
    preencher(versao, [], "Escolhe o ano primeiro");
    const anos = modelo.value ? Object.keys(dados.modelos[modelo.value]).sort((a, b) => b - a) : [];
    preencher(ano, anos, modelo.value ? "Escolhe o ano" : "Escolhe o modelo primeiro");
  }
  modelo.addEventListener("change", escolheuModelo);

  function escolheuAno() {
    dica.textContent = "";
    const lista = versoes();
    preencher(versao, lista.map((_, i) => String(i)), ano.value ? "Escolhe a versão" : "Escolhe o ano primeiro",
      undefined, i => rotuloVersao(lista[i]));
    if (lista.length === 1) {
      versao.value = "0";
      escolheuVersao();
    }
  }
  ano.addEventListener("change", escolheuAno);

  // Botão do consumo real e nota do IUC. Seguem o que está nos campos, porque a pessoa pode mudá-los.
  function atualizarExtras() {
    const v = versoes()[versao.value];
    const real = v && document.getElementById("energia-" + carro).value === v[0] ? consumoReal(v, ano.value) : null;
    const usaReal = num("consumo-" + carro) === real;
    botaoReal.hidden = real === null;
    if (real !== null) {
      botaoReal.textContent = t(usaReal ? "Voltar ao consumo oficial: {n} L/100 km" : "Usar estimativa real: {n} L/100 km", { n: decimal(usaReal ? v[3] : real) });
    }

    const estimado = v && v[0] !== "electric" && num("iuc-" + carro) === iuc(v, ano.value);
    dicaIuc.textContent = estimado
      ? t("IUC estimado: {v} (tabelas de {n}). O CO2 é calculado pelo consumo; confirma o valor do teu carro no Portal das Finanças.", { v: euros(num("iuc-" + carro)), n: ANO_TABELAS })
      : "";
  }
  ["input", "change", "mudou-lingua"].forEach(nome => document.addEventListener(nome, atualizarExtras));

  botaoReal.addEventListener("click", function () {
    const v = versoes()[versao.value];
    const real = consumoReal(v, ano.value);
    const campo = document.getElementById("consumo-" + carro);
    campo.value = Number(campo.value) === real ? v[3] : real;
    campo.dispatchEvent(new Event("input", { bubbles: true })); // recalcula, guarda e muda o botão
  });

  // Versão escolhida → tipo de energia, consumo oficial e IUC
  function escolheuVersao() {
    const v = versoes()[versao.value];
    if (!v) return;
    const [combustivel, , , consumo, teste] = v;
    atualizarUnidades(carro, combustivel);
    document.getElementById("consumo-" + carro).value = consumo;
    document.getElementById("iuc-" + carro).value = iuc(v, ano.value);

    // "Mazda" + "Mazda2" → "Mazda2" (sem repetir a marca)
    const repete = modelo.value.toLowerCase().startsWith(dados.marca.toLowerCase());
    const nome = (repete ? "" : dados.marca + " ") + modelo.value + " " + ano.value;
    dica.refazer = function () {
      const aviso = combustivel === "hybrid" ? "Na estrada, os plug-in gastam em média 3,5 vezes o consumo oficial, porque são pouco carregados."
        : combustivel === "electric" ? "No inverno e em autoestrada gasta mais."
        : "";
      // Nos híbridos plug-in o valor oficial só conta o combustível
      dica.textContent = t(combustivel === "hybrid"
        ? "Consumo de combustível oficial na UE (teste {teste}) para {carro}, com a bateria carregada muitas vezes. A eletricidade é uma estimativa. Ajusta os dois ao teu uso."
        : teste === "NEDC"
        ? "Consumo oficial na UE (teste NEDC, antigo, que costuma ficar abaixo do real) para {carro}. Ajusta se souberes o valor real."
        : "Consumo oficial na UE (teste WLTP) para {carro}. Ajusta se souberes o valor real.", { carro: nome, teste: teste }) + (aviso ? " " + t(aviso) : "");
    };
    dica.refazer();
    atualizarExtras();
    calcular();
  }
  versao.addEventListener("change", escolheuVersao);

  // Quando a língua muda: refaz os nomes das versões
  document.addEventListener("mudou-lingua", function () {
    const lista = versoes();
    versao.querySelectorAll("option").forEach(function (o) {
      if (o.value) o.text = rotuloVersao(lista[o.value]);
    });
  });

  // Escolhe uma opção, se existir na lista
  function escolher(select, valor) {
    const existe = Boolean(valor) && [...select.options].some(o => o.value === valor);
    if (existe) select.value = valor;
    return existe;
  }

  // Para guardar e partilhar (estado.js). A versão vai como "hybrid-3000-210" e não pela
  // posição na lista, que pode mudar quando os dados forem atualizados.
  const codigo = v => v.slice(0, 3).join("-");

  // Os híbridos sem ficha já estiveram nos dados como gasolina ou plug-in
  function procurarVersao(guardada) {
    const lista = versoes();
    const i = lista.findIndex(v => codigo(v) === guardada);
    return i >= 0 ? i : lista.findIndex(v => codigo(v) === guardada.replace(/^(gasoline|hybrid)-/, "hev-"));
  }

  return {
    ler: function () {
      const v = versoes()[versao.value];
      return { marca: marca.value, modelo: modelo.value, ano: ano.value, versao: v ? codigo(v) : "" };
    },
    // Repõe um carro guardado, até onde os dados o permitirem
    repor: async function (escolha) {
      if (!escolha.marca) return;
      // Nomes que mudaram na limpeza dos dados: { "audi.json": { "Audia6": ["audi.json", "A6"] } }
      const pedido = ultimoPedido;
      const antigos = await ler("nomes-antigos.json");
      if (pedido !== ultimoPedido) return;
      const [ficheiro, nome] = antigos?.[escolha.marca]?.[escolha.modelo] || [escolha.marca, escolha.modelo];
      if (!escolher(marca, ficheiro) || !await escolheuMarca()) return;
      // Escolher a versão muda o consumo e o tipo de energia: no fim voltam os valores que lá estavam
      const valores = lerValores();
      if (escolher(modelo, nome)) {
        escolheuModelo();
        if (escolher(ano, escolha.ano)) {
          escolheuAno();
          const i = procurarVersao(escolha.versao || "");
          if (i >= 0) {
            versao.value = String(i);
            escolheuVersao();
          }
        }
      }
      atualizarUnidades(carro, valores["energia-" + carro]);
      aplicarValores(valores);
      atualizarExtras();
      calcular();
    },
  };
}

export async function iniciarCarrosPublico() {
  const marcas = await ler("marcas.json");
  return { atual: ligar("atual", marcas), novo: ligar("novo", marcas) };
}
