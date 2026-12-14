# CATA — Conectando talentos às melhores oportunidades

O **CATA** é uma aplicação web educacional desenvolvida para o Projeto Avaliativo do Módulo 1. A ferramenta compara as competências informadas por uma pessoa com os requisitos de vagas fictícias da área de tecnologia, apresenta os percentuais de compatibilidade e sugere conhecimentos que podem ser priorizados em seu plano de estudos.

## Problema que resolve

Quem está iniciando ou desenvolvendo uma carreira em tecnologia pode ter dificuldade para identificar quais oportunidades estão mais próximas de seu perfil e quais competências precisa desenvolver.

O CATA busca facilitar essa análise, apresentando uma comparação entre as habilidades do candidato e os requisitos das vagas disponíveis no catálogo.

## Funcionalidades

- Cadastro de perfil com nome, área de interesse, cidade, tempo de experiência e competências.
- Validação dos campos obrigatórios e exigência de pelo menos uma competência selecionada.
- Carregamento assíncrono da lista de cidades e do catálogo local de vagas fictícias.
- Conversão dos objetos do arquivo JSON em instâncias da classe `VagaDesenvolvimento`.
- Cálculo do percentual de compatibilidade entre o perfil e cada vaga.
- Identificação das competências encontradas e das competências faltantes.
- Classificação das oportunidades em alta (80% a 100%), média (50% a 79%) e baixa (0% a 49%) compatibilidade.
- Destaque da vaga mais compatível, utilizando área de interesse e experiência como critérios de desempate.
- Recomendações de estudo com base nas competências faltantes mais recorrentes entre as três vagas prioritárias.
- Persistência e restauração do perfil por meio do `localStorage`.
- Interface responsiva, organizada com Flexbox.
- Mensagens de carregamento, catálogo vazio e erro durante a busca das vagas.

## Tecnologias e conceitos utilizados

**HTML5**
- Estrutura semântica com `header`, `nav`, `main`, `section` e `footer`.
- Formulários com campos associados a seus respectivos `label`.
- Imagem com texto alternativo (`alt`).
- Hierarquia de títulos e apenas um `h1`.
- Atributo `lang`, título da página e meta description.
- Recursos de acessibilidade, como mensagens de feedback, navegação por teclado e indicação de foco.

**CSS3**
- Folhas de estilo externas e variáveis CSS.
- Flexbox para organização dos elementos e dos cartões.
- Layout responsivo com media queries.
- Unidades relativas e fluidas para adaptação a diferentes tamanhos de tela.

**JavaScript**
- JavaScript puro com módulos ES (`import` e `export`).
- Manipulação do DOM e tratamento de eventos com `addEventListener`.
- Validação de formulário e prevenção do recarregamento com `preventDefault`.
- Classes, construtores, `this`, herança e sobrescrita de métodos.
- Métodos de array exigidos pelo projeto: `map`, `filter`, `every` e `reduce`.
- Outros métodos utilizados: `sort` e `flatMap`.
- Callback, closure, `Promise`, `async/await` e `fetch`.
- Persistência com `localStorage`, `JSON.stringify` e `JSON.parse`, incluindo tratamento do valor `null` na primeira visita.

O projeto utiliza HTML, CSS e JavaScript puros, sem frameworks JavaScript, TypeScript ou ferramentas de build. O layout utiliza Flexbox, sem CSS Grid.

### Organização da orientação a objetos

A classe `Vaga` concentra os dados e o cálculo de compatibilidade de cada oportunidade. O método `calcularCompatibilidade()` utiliza `this.requisitos` para comparar os requisitos da vaga com as competências informadas pelo candidato.

A classe `VagaDesenvolvimento` herda de `Vaga` por meio de `extends` e `super()`. Ela acrescenta os atributos `nivel` e `stack` e sobrescreve o método `exibirResumo()` para apresentar informações específicas das oportunidades de desenvolvimento de software.

Essa herança permite reutilizar o comportamento comum de uma vaga e acrescentar características próprias das oportunidades de tecnologia.

### Organização do motor de compatibilidade

O cálculo de compatibilidade é realizado para cada vaga do catálogo. Os resultados são ordenados pelo percentual obtido; em caso de empate, a aplicação considera a área de interesse e o nível de experiência informado no perfil.

A recomendação de estudo considera as competências que ainda faltam nas três oportunidades prioritárias, contabilizando aquelas que aparecem com maior frequência.

O projeto também utiliza:
- **Callback:** a função `finalizarAnalise()` recebe outra função como argumento para produzir a mensagem final.
- **Closure:** a função `criarContadorDeAnalises()` preserva o contador de análises realizadas durante a sessão.

## Estrutura do projeto

```text
CATA/
├── index.html
├── README.md
└── assets/
    ├── dados/
    │   ├── cidades-sc.json
    │   └── vagas.json
    ├── img/
    │   ├── background-dots.png
    │   ├── cata.png
    │   ├── cata01.png
    │   ├── cata-responsivo.png
    │   ├── kanban.png
    │   ├── logo.svg
    │   ├── moodboard.png
    │   └── organizacao.png
    ├── scripts/
    │   ├── dados.js
    │   ├── main.js
    │   ├── motor.js
    │   └── ui.js
    └── styles/
        ├── components.css
        ├── layout.css
        ├── reset.css
        ├── style.css
        └── variables.css
```

### Responsabilidade dos módulos JavaScript

| Arquivo | Responsabilidade |
|---|---|
| `motor.js` | Classes, cálculo de compatibilidade, classificação, ordenação, recomendações, callback e closure. |
| `dados.js` | Carregamento dos arquivos JSON e operações de persistência do perfil. |
| `ui.js` | Renderização dos resultados, cartões de vagas, competências e mensagens na interface. |
| `main.js` | Integração dos módulos, inicialização da aplicação, eventos e fluxo principal. |

## Como executar

O projeto utiliza módulos ES e `fetch` para carregar arquivos JSON locais. Por isso, a aplicação deve ser aberta por meio de um servidor local, e não diretamente pelo endereço `file://`.

1. Clone o repositório:

   ```bash
   git clone https://github.com/dasilvaju/CATA.git
   ```

2. Abra a pasta `CATA` no Visual Studio Code.
3. Inicie a extensão **Live Server** pelo arquivo `index.html`.
4. A aplicação será aberta no navegador por um endereço local, como `http://127.0.0.1:5500`.

## Persistência e privacidade

O perfil armazenado contém nome, área de interesse, cidade, tempo de experiência e competências selecionadas.

As informações ficam salvas no `localStorage` do navegador utilizado e não são enviadas a um servidor pela aplicação. O projeto não solicita nem armazena senhas, documentos ou outros dados sensíveis.

Para apagar o perfil salvo, abra o console do navegador e execute:

```js
localStorage.removeItem("candidato");
```

## Planejamento do projeto

O planejamento e o acompanhamento das atividades foram organizados em um quadro Kanban no Notion.

[**Acessar o quadro de planejamento do CATA no Notion**](https://app.notion.com/p/julianavarlett/d259d74d250f8277b264812e904246de?v=40c9d74d250f82b4a29f88a0d0b4bc57&source=copy_link)

## Versionamento

O projeto utiliza Git para controle de versão, seguindo a organização proposta no curso:

- `main`: branch que reúne a versão final do projeto.
- `develop`: branch de integração das funcionalidades.
- `feature/*`: branches destinadas ao desenvolvimento de funcionalidades específicas.

As alterações são registradas por meio de commits com mensagens descritivas e as funcionalidades são integradas à branch `develop` antes da versão final ser consolidada em `main`.

## Melhorias futuras

- Ampliar o catálogo de vagas e permitir sua atualização.
- Implementar filtros por área, modalidade e faixa salarial.
- Permitir que a pessoa usuária escolha diferentes critérios de ordenação.
- Publicar a aplicação no GitHub Pages.
- Acrescentar testes automatizados para o motor de compatibilidade.

## Autoria

**Juliana Silva** — projeto desenvolvido para fins educacionais.