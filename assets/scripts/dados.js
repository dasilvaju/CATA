import { VagaDesenvolvimento } from "./motor.js";

export async function carregarVagas() {
    const resposta = await fetch("./assets/dados/vagas.json");

    if (!resposta.ok) {
        throw new Error(`Falha ao carregar as vagas (HTTP ${resposta.status}).`);
    }

    const dados = await resposta.json();

    if (!Array.isArray(dados)) {
        throw new Error("O catálogo de vagas possui um formato inválido.");
    }

    // O map transforma cada objeto JSON em uma instância da classe do motor.
    return dados.map((vaga) => new VagaDesenvolvimento(
        vaga.id,
        vaga.empresa,
        vaga.cargo,
        vaga.descricao,
        vaga.requisitos,
        vaga.salario,
        vaga.modalidade,
        vaga.local,
        vaga.area,
        vaga.nivel,
        vaga.stack
    ));
}

export async function carregarCidades() {
    const resposta = await fetch("./assets/dados/cidades-sc.json");

    if (!resposta.ok) {
        throw new Error(`Falha ao carregar as cidades (HTTP ${resposta.status}).`);
    }

    const cidades = await resposta.json();

    if (!Array.isArray(cidades)) {
        throw new Error("A lista de cidades possui um formato inválido.");
    }

    return cidades;
}

// ----------------- LOCAL STORAGE -----------------

const CHAVE_CANDIDATO = "candidato";

export function salvarCandidato(candidato) {
    try {
        // Apenas dados de perfil e competências não sensíveis são armazenados.
        localStorage.setItem(CHAVE_CANDIDATO, JSON.stringify(candidato));
        return true;
    } catch (erro) {
        console.warn("Não foi possível salvar o perfil neste navegador.", erro);
        return false;
    }
}

export function carregarCandidato() {
    try {
        const candidatoSalvo = localStorage.getItem(CHAVE_CANDIDATO);

        // Na primeira visita, o valor é null e o formulário permanece vazio.
        if (candidatoSalvo === null) {
            return null;
        }

        const candidato = JSON.parse(candidatoSalvo);

        if (
            !candidato ||
            typeof candidato !== "object" ||
            typeof candidato.nome !== "string" ||
            !Array.isArray(candidato.competencias)
        ) {
            localStorage.removeItem(CHAVE_CANDIDATO);
            return null;
        }

        return candidato;
    } catch (erro) {
        console.warn("O perfil salvo não pôde ser lido e será descartado.", erro);

        try {
            localStorage.removeItem(CHAVE_CANDIDATO);
        } catch (erroRemocao) {
            console.warn("Não foi possível limpar o perfil inválido.", erroRemocao);
        }

        return null;
    }
}
