// ----------------- ELEMENTOS DA INTERFACE -----------------

const secaoResumo = document.querySelector("#resumo");
const textoResumo = document.querySelector("#texto-resumo");
const secaoResultados = document.querySelector("#resultados");
const cardMelhorVaga = document.querySelector("#card-melhor-vaga");
const listaVagas = document.querySelector("#lista-vagas");
const quantidadeVagas = document.querySelector("#quantidade-vagas");
const listaCompetencias = document.querySelector("#lista-competencias");

// Todos os valores do catálogo são escapados antes de entrar em templates HTML.
function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (caractere) => {
        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caractere];
    });
}

function renderizarTags(competencias, classe = "tag") {
    if (!competencias || competencias.length === 0) {
        return '<span class="texto-vazio">Nenhuma competência nesta lista.</span>';
    }

    return competencias.map((competencia) =>
        `<span class="${classe}">${escaparHTML(competencia)}</span>`
    ).join("");
}

function renderizarComparacao(compatibilidade) {
    return `
        <div class="comparacao-competencias">
            <div class="grupo-competencias encontradas">
                <h4>Competências encontradas (${compatibilidade.competenciasEncontradas.length})</h4>
                <div class="tags">${renderizarTags(compatibilidade.competenciasEncontradas, "tag tag-encontrada")}</div>
            </div>
            <div class="grupo-competencias faltantes">
                <h4>Competências faltantes (${compatibilidade.competenciasFaltantes.length})</h4>
                <div class="tags">${renderizarTags(compatibilidade.competenciasFaltantes, "tag tag-faltante")}</div>
            </div>
        </div>
    `;
}

function renderizarIndicador(compatibilidade) {
    const classe = compatibilidade.percentual >= 80
        ? "alta"
        : compatibilidade.percentual >= 50
            ? "media"
            : "baixa";

    return `
        <div class="indicador-compatibilidade">
            <div>
                <span class="rotulo-indicador">Compatibilidade</span>
                <strong class="percentual">${compatibilidade.percentual}%</strong>
            </div>
            <span class="selo-compatibilidade ${classe}">${escaparHTML(compatibilidade.classificacao)}</span>
        </div>
    `;
}

// ----------------- ESTADOS DA INTERFACE -----------------

export function esconderResultados() {
    secaoResultados.hidden = true;
    cardMelhorVaga.replaceChildren();
    listaVagas.replaceChildren();
    listaCompetencias.replaceChildren();
}

export function mostrarMensagemStatus(mensagem, tipo = "info") {
    secaoResumo.hidden = false;
    secaoResumo.classList.toggle("status-erro", tipo === "erro");
    textoResumo.textContent = mensagem;
}

export function atualizarResumo(mensagemResumo, candidato, numeroAnalise) {
    secaoResumo.hidden = false;
    secaoResumo.classList.remove("status-erro");
    textoResumo.replaceChildren();

    const saudacao = document.createElement("span");
    saudacao.className = "saudacao-resumo";
    saudacao.textContent = mensagemResumo;

    const detalhes = document.createElement("span");
    detalhes.className = "detalhes-resumo";
    detalhes.textContent = `Área: ${candidato.areaInteresse} · Cidade: ${candidato.cidade} · Experiência: ${candidato.experiencia} · Análise nº ${numeroAnalise}.`;

    textoResumo.append(saudacao, detalhes);
}

// ----------------- MELHOR OPORTUNIDADE -----------------

export function mostrarMelhorVaga(vaga, compatibilidade) {
    cardMelhorVaga.innerHTML = `
        <div class="cartao-destaque">
            <div class="cartao-destaque-topo">
                <div>
                    <p class="etiqueta-destaque">Maior compatibilidade</p>
                    <h4>${escaparHTML(vaga.cargo)}</h4>
                    <p class="empresa">${escaparHTML(vaga.empresa)}</p>
                </div>
                ${renderizarIndicador(compatibilidade)}
            </div>

            <p class="descricao-vaga">${escaparHTML(vaga.descricao)}</p>

            <div class="dados-vaga">
                <div><span>Área</span><strong>${escaparHTML(vaga.area)}</strong></div>
                <div><span>Nível</span><strong>${escaparHTML(vaga.nivel)}</strong></div>
                <div><span>Local</span><strong>${escaparHTML(vaga.local)}</strong></div>
                <div><span>Modalidade</span><strong>${escaparHTML(vaga.modalidade)}</strong></div>
                <div><span>Salário</span><strong>${escaparHTML(vaga.salario)}</strong></div>
            </div>

            <p class="resumo-tecnologias"><strong>Resumo da vaga:</strong> ${escaparHTML(vaga.exibirResumo())}</p>
            ${compatibilidade.atendeTodosOsRequisitos
                ? '<p class="aviso-compatibilidade-total">Seu perfil atende a todos os requisitos listados.</p>'
                : ""}
            ${renderizarComparacao(compatibilidade)}
        </div>
    `;
}

// ----------------- OUTRAS OPORTUNIDADES -----------------

export function mostrarOutrasVagas(analises) {
    listaVagas.replaceChildren();
    quantidadeVagas.textContent = `${analises.length} outra(s) oportunidade(s) encontrada(s).`;

    if (analises.length === 0) {
        listaVagas.innerHTML = '<p class="texto-vazio">Não há outras vagas no catálogo.</p>';
        return;
    }

    listaVagas.innerHTML = analises.map(({ vaga, compatibilidade }) => `
        <article class="card-vaga" aria-labelledby="vaga-${Number(vaga.id)}-titulo">
            <div class="card-vaga-cabecalho">
                <div>
                    <p class="etiqueta-destaque">${escaparHTML(vaga.area)} · ${escaparHTML(vaga.nivel)}</p>
                    <h4 id="vaga-${Number(vaga.id)}-titulo">${escaparHTML(vaga.cargo)}</h4>
                    <p class="empresa">${escaparHTML(vaga.empresa)}</p>
                </div>
                ${renderizarIndicador(compatibilidade)}
            </div>

            <p class="descricao-vaga">${escaparHTML(vaga.descricao)}</p>
            ${renderizarComparacao(compatibilidade)}

            <details class="detalhes-vaga">
                <summary>Ver informações da oportunidade</summary>
                <dl class="dados-vaga dados-vaga-detalhes">
                    <div><dt>Local</dt><dd>${escaparHTML(vaga.local)}</dd></div>
                    <div><dt>Modalidade</dt><dd>${escaparHTML(vaga.modalidade)}</dd></div>
                    <div><dt>Salário</dt><dd>${escaparHTML(vaga.salario)}</dd></div>
                    <div><dt>Stack</dt><dd>${escaparHTML(vaga.stack.join(", "))}</dd></div>
                </dl>
                <p class="resumo-tecnologias">${escaparHTML(vaga.exibirResumo())}</p>
            </details>
        </article>
    `).join("");
}

// ----------------- RECOMENDAÇÃO DE ESTUDO -----------------

export function mostrarCompetencias(competencias) {
    listaCompetencias.replaceChildren();

    if (competencias.length === 0) {
        listaCompetencias.innerHTML = '<li class="texto-vazio">Parabéns! Seu perfil atende aos requisitos das oportunidades mais compatíveis analisadas.</li>';
        return;
    }

    listaCompetencias.innerHTML = competencias.map(({ competencia, frequencia }) => `
        <li class="item-recomendacao">
            <span>${escaparHTML(competencia)}</span>
            <small>Requisito em ${frequencia} das 3 vagas prioritárias</small>
        </li>
    `).join("");
}

// ----------------- EXIBIÇÃO FINAL -----------------

export function mostrarResultado() {
    secaoResultados.hidden = false;
}
