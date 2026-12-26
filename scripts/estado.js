// ================= GUARDAR E PARTILHAR =================
// Guarda os valores no browser (localStorage) e cria links com a simulação.
// O estado é um objeto simples: { "km-ano": "15000", "marca-novo": "bmw.json", ... }
// Nos links vai depois do # (essa parte do endereço não é enviada ao servidor).

const CHAVE = "simulacao";
const PREFIXO = "#s=1&";
const CARROS = ["atual", "novo"];
const ESCOLHAS = ["marca", "modelo", "ano", "versao"]; // carro escolhido (ver carros-publico.js)

// Campos com valores, sem as listas de marca/modelo/ano/versão
function campos() {
  return [...document.querySelectorAll("#km-ano, #anos-comparar, .carro .campo input, .carro select")]
    .filter(campo => !campo.closest(".grelha--escolhas"));
}

export function lerValores() {
  return Object.fromEntries(campos().map(campo => [campo.id, campo.value]));
}

// Só aceita números a partir de 0 (ou vazio) e opções que existem na lista
function valido(campo, valor) {
  if (typeof valor !== "string") return false;
  if (campo.tagName === "SELECT") return [...campo.options].some(o => o.value === valor);
  return valor === "" || (Number.isFinite(Number(valor)) && Number(valor) >= 0);
}

export function aplicarValores(estado) {
  campos().forEach(function (campo) {
    if (valido(campo, estado[campo.id])) campo.value = estado[campo.id];
  });
}

// Valores e carros escolhidos ("carros" vem de iniciarCarrosPublico)
function lerEstado(carros) {
  const estado = lerValores();
  CARROS.forEach(function (carro) {
    const escolha = carros[carro].ler();
    ESCOLHAS.forEach(nome => { if (escolha[nome]) estado[nome + "-" + carro] = escolha[nome]; });
  });
  return estado;
}

export function escolhaDoCarro(estado, carro) {
  return Object.fromEntries(ESCOLHAS.map(nome => [nome, estado[nome + "-" + carro]]));
}

// Estado ao abrir a página: o link ganha aos valores guardados. Devolve null se não houver nada.
export function estadoInicial() {
  if (location.hash.startsWith(PREFIXO)) {
    const doLink = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
    history.replaceState(null, "", location.pathname + location.search);
    if (campos().some(campo => valido(campo, doLink[campo.id]))) return doLink;
  }
  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE));
    return guardado && typeof guardado === "object" ? guardado : null;
  } catch (erro) {
    return null; // browser sem armazenamento ou dados estragados
  }
}

function linkPartilha(carros) {
  return location.origin + location.pathname + PREFIXO + new URLSearchParams(lerEstado(carros));
}

// Liga a gravação automática e os botões
export function ligarEstado(carros, avisar) {
  function guardar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lerEstado(carros)));
    } catch (erro) {
      // Sem armazenamento, o site funciona na mesma (só não guarda)
    }
  }
  document.addEventListener("input", guardar);
  document.addEventListener("change", guardar);

  // Link colado num separador onde o site já está aberto
  window.addEventListener("hashchange", function () {
    if (location.hash.startsWith(PREFIXO)) location.reload();
  });

  const link = document.getElementById("link-partilha");
  document.getElementById("copiar-link").addEventListener("click", async function () {
    link.value = linkPartilha(carros);
    try {
      await navigator.clipboard.writeText(link.value);
      link.hidden = true;
      avisar("Link copiado.");
    } catch (erro) {
      link.hidden = false;
      link.select();
      avisar("Não foi possível copiar. Copia o link à mão:");
    }
  });

  document.getElementById("repor").addEventListener("click", function () {
    try {
      localStorage.removeItem(CHAVE);
    } catch (erro) {
      // Nada guardado
    }
    // Alguns browsers mantêm os campos ao recarregar: repõe-nos primeiro
    campos().forEach(function (campo) {
      if (campo.tagName === "SELECT") campo.selectedIndex = Math.max(0, [...campo.options].findIndex(o => o.defaultSelected));
      else campo.value = campo.defaultValue;
    });
    location.reload();
  });
}
