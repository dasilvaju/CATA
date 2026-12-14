// ----------------- IMPORTS -----------------

import {
    carregarVagas,
    carregarCidades,
    salvarCandidato,
    carregarCandidato
} from "./dados.js";

import {
    ordenarVagasPorCompatibilidade,
    gerarRecomendacao,
    finalizarAnalise,
    exibirMensagemFinal,
    criarContadorDeAnalises
} from "./motor.js";

import {
    atualizarResumo,
    mostrarMelhorVaga,
    mostrarOutrasVagas,
    mostrarCompetencias,
    mostrarResultado,
    mostrarMensagemStatus,
    esconderResultados
} from "./ui.js";

// ----------------- ELEMENTOS -----------------

const formulario = document.querySelector("#form-candidato");
const selectCidade = document.querySelector("#cidade");
const erroFormulario = document.querySelector("#erro-formulario");
const erroCompetencias = document.querySelector("#erro-competencias");
const grupoCompetencias = document.querySelector("#grupo-competencias");
const feedbackFormulario = document.querySelector("#feedback-formulario");
const botaoEnviar = formulario.querySelector('button[type="submit"]');
const contarAnalises = criarContadorDeAnalises();

// ----------------- PERFIL E VALIDAÇÃO -----------------

function obterPerfilDoFormulario() {
    const dadosFormulario = new FormData(formulario);

    return {
        nome: String(dadosFormulario.get("nome") || "").trim(),
        areaInteresse: String(dadosFormulario.get("areaInteresse") || ""),
        cidade: String(dadosFormulario.get("cidade") || ""),
        experiencia: String(dadosFormulario.get("experiencia") || ""),
        competencias: dadosFormulario.getAll("competencias").map(String)
    };
}

function validarFormulario() {
    const camposObrigatorios = Array.from(formulario.querySelectorAll("[required]"));
    const camposInvalidos = camposObrigatorios.filter((campo) => !campo.value.trim());
    const competenciasSelecionadas = formulario.querySelectorAll('input[name="competencias"]:checked');
    const semCompetencias = competenciasSelecionadas.length === 0;

    camposObrigatorios.forEach((campo) => {
        const invalido = !campo.value.trim();
        campo.setAttribute("aria-invalid", String(invalido));
    });

    grupoCompetencias.setAttribute("aria-invalid", String(semCompetencias));
    erroCompetencias.textContent = semCompetencias
        ? "Selecione pelo menos uma competência para continuar."
        : "";

    const formularioInvalido = camposInvalidos.length > 0 || semCompetencias;

    if (formularioInvalido) {
        const nomesCampos = camposInvalidos.map((campo) => {
            const label = formulario.querySelector(`label[for="${campo.id}"]`);
            return label ? label.textContent : campo.name;
        });

        const mensagens = [];

        if (nomesCampos.length > 0) {
            mensagens.push(`Preencha os campos obrigatórios: ${nomesCampos.join(", ")}.`);
        }

        if (semCompetencias) {
            mensagens.push("Escolha ao menos uma competência.");
        }

        erroFormulario.textContent = mensagens.join(" ");
        erroFormulario.hidden = false;

        const primeiroCampoInvalido = camposInvalidos[0];
        if (primeiroCampoInvalido) {
            primeiroCampoInvalido.focus();
        } else if (semCompetencias) {
            formulario.querySelector('input[name="competencias"]').focus();
        }

        return false;
    }

    erroFormulario.textContent = "";
    erroFormulario.hidden = true;
    feedbackFormulario.textContent = "";
    return true;
}

// ----------------- CIDADES -----------------

async function preencherCidades() {
    try {
        const cidades = await carregarCidades();
        const opcaoInicial = document.createElement("option");
        opcaoInicial.value = "";
        opcaoInicial.textContent = "Selecione sua cidade";
        selectCidade.replaceChildren(opcaoInicial);

        cidades.forEach((cidade) => {
            const option = document.createElement("option");
            option.value = cidade.nome;
            option.textContent = cidade.nome;
            selectCidade.appendChild(option);
        });

        selectCidade.disabled = false;
        return true;
    } catch (erro) {
        console.error(erro);
        selectCidade.replaceChildren();

        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Não foi possível carregar as cidades";
        selectCidade.appendChild(option);
        selectCidade.disabled = true;
        feedbackFormulario.textContent = "Não foi possível carregar a lista de cidades. Atualize a página e tente novamente.";
        return false;
    }
}

// ----------------- RESTAURAÇÃO DO PERFIL -----------------

function restaurarPerfil(candidato) {
    if (!candidato) {
        return;
    }

    formulario.elements.nome.value = candidato.nome || "";
    formulario.elements.areaInteresse.value = candidato.areaInteresse || "Qualquer área";
    formulario.elements.cidade.value = candidato.cidade || "";
    formulario.elements.experiencia.value = candidato.experiencia || "";

    const competenciasSalvas = Array.isArray(candidato.competencias)
        ? candidato.competencias
        : [];

    formulario.querySelectorAll('input[name="competencias"]').forEach((checkbox) => {
        checkbox.checked = competenciasSalvas.includes(checkbox.value);
    });

    feedbackFormulario.textContent = "Encontramos um perfil salvo neste navegador. Você pode atualizá-lo antes de fazer uma nova análise.";
}

async function inicializarAplicacao() {
    const cidadesCarregadas = await preencherCidades();
    const candidatoSalvo = carregarCandidato();

    if (candidatoSalvo && cidadesCarregadas) {
        restaurarPerfil(candidatoSalvo);
    }
}

inicializarAplicacao();

// ----------------- EVENTO DO FORMULÁRIO -----------------

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!validarFormulario()) {
        return;
    }

    const candidato = obterPerfilDoFormulario();
    const perfilSalvo = salvarCandidato(candidato);

    if (!perfilSalvo) {
        feedbackFormulario.textContent = "O navegador não permitiu salvar seu perfil. A análise continuará normalmente.";
    } else {
        feedbackFormulario.textContent = "Perfil salvo neste navegador.";
    }

    esconderResultados();
    mostrarMensagemStatus("Carregando vagas…");
    botaoEnviar.disabled = true;
    botaoEnviar.textContent = "Analisando…";

    try {
        const vagas = await carregarVagas();

        if (vagas.length === 0) {
            mostrarMensagemStatus("Nada encontrado: ainda não há vagas cadastradas para análise.");
            return;
        }

        const analisesOrdenadas = ordenarVagasPorCompatibilidade(candidato, vagas);

        if (analisesOrdenadas.length === 0) {
            mostrarMensagemStatus("Nada encontrado para os critérios informados.");
            return;
        }

        // O reduce seleciona a melhor análise; em empate, mantém a primeira,
        // que já foi ordenada pela área de interesse e pela experiência.
        const melhorAnalise = analisesOrdenadas.reduce((melhor, atual) => {
            return atual.compatibilidade.percentual > melhor.compatibilidade.percentual
                ? atual
                : melhor;
        }, analisesOrdenadas[0]);

        const outrasAnalises = analisesOrdenadas.filter((analise) => analise !== melhorAnalise);
        const competenciasRecomendadas = gerarRecomendacao(candidato, analisesOrdenadas);
        const numeroAnalise = contarAnalises();
        const mensagemResumo = finalizarAnalise(candidato.nome, exibirMensagemFinal);

        atualizarResumo(mensagemResumo, candidato, numeroAnalise);
        mostrarMelhorVaga(melhorAnalise.vaga, melhorAnalise.compatibilidade);
        mostrarOutrasVagas(outrasAnalises);
        mostrarCompetencias(competenciasRecomendadas);
        mostrarResultado();
    } catch (erro) {
        console.error(erro);
        mostrarMensagemStatus("Não foi possível carregar as vagas. Confira se o Live Server está ativo e tente novamente.", "erro");
    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = "Encontrar oportunidades";
    }
});
