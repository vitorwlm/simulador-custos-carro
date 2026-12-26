// ================= CARROS =================
// Listas e unidades usadas na escolha do carro (os dados estão em carros-publico.js).

import { calcular } from "./resultado.js";
import { t } from "./idiomas.js";

// Enche um <select> com uma lista de nomes (sem nomes, fica desativado)
// Se "dados" vier a null, o ficheiro não carregou e o texto avisa disso
export function preencher(select, nomes, textoInicial, dados, rotulo) {
  if (dados === null) textoInicial = "Não foi possível carregar";
  else if (dados && nomes.length === 0) textoInicial = "Sem resultados";
  select.innerHTML = "";
  select.disabled = nomes.length === 0;
  select.add(new Option(t(textoInicial), ""));
  nomes.forEach(function (nome) {
    select.add(new Option(rotulo ? rotulo(nome) : nome, nome));
  });
}

// Muda unidades e etiqueta conforme o combustível.
// Os valores de exemplo só mudam quando o tipo de energia muda, para não apagar o que a pessoa escreveu.
export function atualizarUnidades(carro, combustivel) {
  const eletrico = combustivel === "electric";
  const plugin = combustivel === "hybrid";
  const tipo = document.getElementById("tipo-" + carro);
  const mudouTipo = (tipo.dataset.energia === "eletrico") !== eletrico;

  document.getElementById("unidade-consumo-" + carro).textContent = eletrico ? "kWh/100 km" : "L/100 km";
  document.getElementById("unidade-preco-" + carro).textContent = eletrico ? "€/kWh" : "€/L";

  if (mudouTipo) {
    document.getElementById("consumo-" + carro).value = eletrico ? 16 : 6.5;
    document.getElementById("preco-energia-" + carro).value = eletrico ? 0.20 : 1.70;
  }

  tipo.textContent = t(eletrico ? "Elétrico" : "Combustão");
  // Mantém a escolha manual do tipo de energia igual ao carro escolhido
  document.getElementById("energia-" + carro).value = combustivel;
  document.getElementById("titulo-energia-" + carro).textContent = t(eletrico ? "Eletricidade" : plugin ? "Combustível e eletricidade" : "Combustível");
  document.getElementById("rotulo-preco-" + carro).textContent = t(eletrico ? "Preço em casa" : "Preço do combustível");
  // Eletricidade: os plug-in mostram os 4 campos; os elétricos já têm o consumo e o preço em casa em cima
  document.getElementById("eletricidade-" + carro).hidden = !eletrico && !plugin;
  document.getElementById("eletricidade-consumo-" + carro).closest("label").hidden = !plugin;
  document.getElementById("preco-casa-" + carro).closest("label").hidden = !plugin;
  tipo.dataset.energia = eletrico ? "eletrico" : "combustao";

  calcular();
}

// Escolha manual do tipo de energia
export function iniciarCarros() {
  ["atual", "novo"].forEach(function (carro) {
    const energia = document.getElementById("energia-" + carro);
    energia.addEventListener("change", function () {
      atualizarUnidades(carro, energia.value);
    });
  });
}
