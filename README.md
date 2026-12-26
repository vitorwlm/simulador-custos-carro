# Compensa trocar de carro?

Simulador que compara o que gastas por ano com o teu carro e com um carro novo, e mostra em quantos anos a troca se paga.

**Ver online:** https://vitorwlm.github.io/simulador-custos-carro/

![Mostrador com o tempo até a troca se pagar](imagens/partilha.png)

## O que faz

- Compara combustível ou eletricidade, seguro, IUC, manutenção e inspeção dos dois carros.
- Mostra o tempo até a troca se pagar num mostrador, com a conclusão: compensa, compensa mas demora, ou não compensa.
- Inclui os apoios à compra de carros elétricos em Portugal (Fundo Ambiental e o apoio anunciado para famílias com tarifa social).
- Calcula a prestação, os juros e o gasto por mês se pagares a crédito.
- Diz até que preço, ou a partir de quantos km por ano, a troca se paga no prazo que escolheres.
- Compara o custo total dos dois carros nesse prazo, com a desvalorização.
- Estima o consumo real e o IUC do carro escolhido.
- Gráfico interativo do custo acumulado ao longo dos anos.
- Conta a eletricidade dos híbridos plug-in e o preço de carregar em casa e fora.
- O resultado atualiza enquanto escreves.
- Guarda os valores no browser e cria um link para partilhar a simulação.
- Português e inglês.

## Correr no teu computador

Precisa de [Node.js](https://nodejs.org) 22.9 ou mais recente. Não há nada para instalar.

```bash
npm start
```

Abre http://localhost:3000.

### De onde vêm os carros

Dados oficiais da [Agência Europeia do Ambiente (EEA)](https://www.eea.europa.eu/en/datahub/datahubitem-view/fa8b1229-3db6-495d-b18e-9c9b3267c02b) sobre os carros novos registados na UE (2011 a 2025). Escolhes marca, modelo, ano e versão (cilindrada e potência), e o consumo oficial é preenchido. Os dados estão guardados no projeto, em `dados/carros/`.

Os nomes vêm dos registos de cada país e por isso foram limpos: o mesmo modelo tinha várias grafias, alguns carros estavam na marca errada e havia versões repetidas. Para corrigir um nome ou retirar um valor errado, muda `ferramentas/regras-carros.js` e corre:

```bash
npm run limpar-carros
```

Para ver o que mudava sem gravar:

```bash
npm run limpar-carros -- --ver
```

### Estimativas

- **Consumo real:** soma ao consumo oficial a diferença média medida na estrada. No teste WLTP são 21% na gasolina e 17% no gasóleo ([Comissão Europeia](https://climate.ec.europa.eu/news-other-reads/news/publication-real-world-co2-emissions-and-fuel-consumption-cars-and-vans-collected-2022-2024-07-26_en), carros de 2022). No teste NEDC são 27% a 40%, conforme o ano ([ICCT](https://theicct.org/publication/from-laboratory-to-road-a-2018-update/)).
- **IUC:** tabelas da categoria B de 2026, em `scripts/iuc.js`. O CO2 é calculado pelo consumo, por isso o valor pode falhar perto do limite de um escalão. É preciso confirmar as tabelas todos os anos no Portal das Finanças.
- **Desvalorização:** 8% por ano no carro atual e 15% no novo são só valores de partida.

### Testes

```bash
npm test
```

## Estrutura

```
index.html          página
styles/             CSS por partes (base, topo, formulário, resultado, gráfico, resumo, layout)
scripts/            JavaScript em módulos
  main.js           arranque
  idiomas.js        traduções PT / EN
  formatar.js       números e euros
  calculo.js        lê os campos, custos por ano e notas
  contas.js         crédito, apoios, preço máximo, km e desvalorização
  iuc.js            tabelas do IUC
  consumo-real.js   estimativa do consumo na estrada
  resultado.js      conclusão, mostrador e tabelas
  grafico.js        gráfico (Chart.js)
  carros.js         listas e unidades da escolha do carro
  estado.js         guardar os valores e criar o link de partilha
  carros-publico.js marca, modelo, ano e versão (dados da EEA)
  vendor/           Chart.js
dados/carros/       um ficheiro por marca com os dados da EEA
ferramentas/        limpeza dos dados dos carros (regras e programa)
fontes/             letra Archivo
imagens/            ícone e imagem de partilha
testes/             testes das contas
server.js           servidor para correr no computador
```

## Avisos

- Os valores são estimativas para orientação e não são aconselhamento financeiro.
- As regras dos apoios do Estado podem mudar. Confirma sempre no Fundo Ambiental.
- O site não usa cookies, não recolhe dados pessoais e não faz pedidos a outros sites. Os valores ficam guardados só no browser; se copiares o link da simulação, vão nesse link (depois do `#`, que não é enviado ao servidor).
- As marcas e modelos pertencem aos seus donos. Este projeto não tem ligação a nenhuma marca.

## Créditos de terceiros

| O quê | Autor | Licença |
|---|---|---|
| Letra [Archivo](https://github.com/Omnibus-Type/Archivo) | The Archivo Project Authors | SIL Open Font License 1.1 ([fontes/OFL.txt](fontes/OFL.txt)) |
| [Chart.js](https://www.chartjs.org) 4.4.7 | Chart.js Contributors | MIT ([scripts/vendor/LICENSE-chart.js.md](scripts/vendor/LICENSE-chart.js.md)) |
| Dados de veículos | [Agência Europeia do Ambiente (EEA)](https://www.eea.europa.eu/en/datahub/datahubitem-view/fa8b1229-3db6-495d-b18e-9c9b3267c02b), monitorização das emissões de CO2 dos carros novos (Regulamento (UE) 2019/631), 2011 a 2025 | CC BY 4.0. Agrupado por marca, modelo, ano e versão, com o consumo médio oficial. Alterações: nomes corrigidos e agrupados, híbridos sem ficha identificados, versões repetidas ou erradas retiradas |

## Direitos de autor

© 2026 vitorwlm. Todos os direitos reservados. Ver [LICENSE](LICENSE).

---

**English:** A simulator that compares the yearly running costs of your current car with a new one and shows how many years the switch takes to pay off, including Portuguese EV purchase support and loan payments. © 2026 vitorwlm, all rights reserved.
