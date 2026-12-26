# Compensa trocar de carro?

Simulador gratuito que compara o que gastas com o teu carro e com um carro novo, e mostra em quantos anos a troca se paga. Feito para Portugal, em português e inglês.

### [Abrir o simulador](https://vitorwlm.github.io/simulador-custos-carro/)

[![O simulador com um Golf a gasóleo de 2015 e um carro elétrico: a troca paga-se em 8,4 anos](imagens/simulador.png)](https://vitorwlm.github.io/simulador-custos-carro/)

*Exemplo com valores ilustrativos.*

[English](#english)

## Em que consiste

Um carro novo pode gastar menos por ano, mas custa dinheiro a comprar. Este projeto junta as duas coisas e responde a uma pergunta: **ao fim de quanto tempo a poupança paga a troca?**

1. **Dizes o que tens:** os km que fazes por ano, o teu carro, as despesas e por quanto o consegues vender.
2. **Dizes o que queres:** o carro novo, o preço, o apoio do Estado e se pagas a pronto ou a crédito.
3. **Vês a resposta:** o simulador soma os custos por ano de cada carro e divide o dinheiro que falta pela poupança de cada ano.

No exemplo da imagem, a troca custa 16 000 € (carro novo de 25 000 € menos 9000 € da venda do atual) e poupa cerca de 1900 € por ano. Paga-se em 8,4 anos.

Serve para quem está a pensar trocar de carro e quer fazer as contas antes de decidir. Os valores de partida são estimativas e podem ser todos alterados.

## O que faz

**Responde à pergunta**
- Diz se a troca compensa, demora ou não compensa, e em quantos anos se paga.
- Mostra o preço máximo do carro novo e o mínimo de km por ano para a troca se pagar no prazo que escolheres.
- Compara o custo total dos dois carros nesse prazo, com a desvalorização.

**Conta com as despesas**
- Combustível ou eletricidade, seguro, IUC, manutenção e inspeção.
- Carregar em casa ou fora, também nos híbridos plug-in.
- Crédito: prestação, juros e gasto por mês.
- Apoios à compra de elétricos em Portugal (Fundo Ambiental e o apoio anunciado para famílias com tarifa social).

**Poupa-te trabalho**
- Escolhes o carro entre quase 900 modelos de 68 marcas, de 2011 a 2025, e o consumo oficial e o IUC estimado são preenchidos.
- Um botão troca o consumo oficial por uma estimativa do real.
- O resultado atualiza enquanto escreves, fica guardado no browser e pode ser partilhado com um link.

![Gráfico do custo acumulado dos dois carros, com o ponto em que a troca se paga](imagens/grafico.png)

Sem conta, sem cookies e sem pedidos a outros sites.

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
imagens/            ícone, imagem de partilha e imagens deste README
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

## English

**Is it worth switching cars?** A new car may cost less to run, but you have to buy it first. This free simulator adds up the yearly costs of your current car and a new one, then works out how many years of savings it takes to pay for the switch. Built for Portugal. [Open the simulator](https://vitorwlm.github.io/simulador-custos-carro/) and choose EN at the top.

- Payback time, plus the highest price and minimum yearly km for the switch to pay off in the time you choose.
- Total cost of both cars over that time, including depreciation.
- Fuel or electricity, home and public charging, insurance, road tax (IUC), maintenance, inspection, loan payments and Portuguese EV purchase support.
- Nearly 900 models from 68 makes (2011 to 2025) with official EU consumption, and a real-world estimate for petrol, diesel and non-plug-in hybrid cars.
- No account, no cookies and no requests to other sites.

Values are estimates for guidance only and are not financial advice. © 2026 vitorwlm, all rights reserved.
