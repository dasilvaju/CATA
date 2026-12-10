// ----------------- CLASSES DO MOTOR -----------------

export class Vaga {
    constructor(
        id,
        empresa,
        cargo,
        descricao,
        requisitos,
        salario,
        modalidade,
        local,
        area
    ) {
        this.id = id;
        this.empresa = empresa;
        this.cargo = cargo;
        this.descricao = descricao;
        this.requisitos = Array.isArray(requisitos) ? requisitos : [];
        this.salario = salario;
        this.modalidade = modalidade;
        this.local = local;
        this.area = area;
    }

    // O cálculo fica na própria vaga porque os requisitos pertencem a ela.
    calcularCompatibilidade(candidato) {
        const competencias = Array.isArray(candidato.competencias)
            ? candidato.competencias
            : [];

        const competenciasEncontradas = this.requisitos.filter((requisito) =>
            competencias.includes(requisito)
        );

        const competenciasFaltantes = this.requisitos.filter((requisito) =>
            !competencias.includes(requisito)
        );

        const percentual = this.requisitos.length === 0
            ? 0
            : Math.round((competenciasEncontradas.length / this.requisitos.length) * 100);

        return {
            percentual,
            classificacao: classificarCompatibilidade(percentual),
            competenciasEncontradas,
            competenciasFaltantes,
            atendeTodosOsRequisitos: this.requisitos.length > 0 &&
                this.requisitos.every((requisito) => competencias.includes(requisito))
        };
    }

    exibirResumo() {
        return `${this.cargo} — ${this.empresa}`;
    }
}

export class VagaDesenvolvimento extends Vaga {
    constructor(
        id,
        empresa,
        cargo,
        descricao,
        requisitos,
        salario,
        modalidade,
        local,
        area,
        nivel,
        stack
    ) {
        super(
            id,
            empresa,
            cargo,
            descricao,
            requisitos,
            salario,
            modalidade,
            local,
            area
        );

        this.nivel = nivel;
        this.stack = Array.isArray(stack) ? stack : [];
    }

    // A subclasse acrescenta nível e stack ao resumo da vaga de tecnologia.
    exibirResumo() {
        const resumoBase = super.exibirResumo();
        const tecnologias = this.stack.length > 0
            ? this.stack.join(", ")
            : "Stack não informada";

        return `${resumoBase} • ${this.nivel} • ${this.area} • Stack: ${tecnologias}`;
    }
}

// ----------------- COMPATIBILIDADE E CLASSIFICAÇÃO -----------------

export function calcularCompatibilidade(candidato, vaga) {
    return vaga.calcularCompatibilidade(candidato);
}

export function classificarCompatibilidade(percentual) {
    if (percentual >= 80) {
        return "Alta compatibilidade";
    }

    if (percentual >= 50) {
        return "Média compatibilidade";
    }

    return "Baixa compatibilidade";
}

export function atendeTodosOsRequisitos(candidato, vaga) {
    return vaga.requisitos.length > 0 && vaga.requisitos.every((requisito) =>
        candidato.competencias.includes(requisito)
    );
}

// ----------------- ORDENAÇÃO E CRITÉRIOS DE DESEMPATE -----------------

export function calcularNivelExperiencia(experiencia) {
    if (experiencia === "Sem experiência" || experiencia === "Até 6 meses") {
        return "Júnior";
    }

    if (experiencia === "6 meses a 1 ano" || experiencia === "1 a 2 anos") {
        return "Pleno";
    }

    return "Sênior";
}

function compararAnalises(analiseA, analiseB, candidato) {
    const diferencaCompatibilidade =
        analiseB.compatibilidade.percentual - analiseA.compatibilidade.percentual;

    if (diferencaCompatibilidade !== 0) {
        return diferencaCompatibilidade;
    }

    // Em caso de empate, prioriza a área escolhida pelo candidato.
    if (candidato.areaInteresse !== "Qualquer área") {
        const areaA = analiseA.vaga.area === candidato.areaInteresse;
        const areaB = analiseB.vaga.area === candidato.areaInteresse;

        if (areaA !== areaB) {
            return Number(areaB) - Number(areaA);
        }
    }

    // Persistindo o empate, usa o tempo de experiência informado no perfil.
    const nivelExperiencia = calcularNivelExperiencia(candidato.experiencia);
    const experienciaA = analiseA.vaga.nivel === nivelExperiencia;
    const experienciaB = analiseB.vaga.nivel === nivelExperiencia;

    if (experienciaA !== experienciaB) {
        return Number(experienciaB) - Number(experienciaA);
    }

    return analiseA.vaga.id - analiseB.vaga.id;
}

export function ordenarVagasPorCompatibilidade(candidato, vagas) {
    return vagas
        .map((vaga) => ({
            vaga,
            compatibilidade: vaga.calcularCompatibilidade(candidato)
        }))
        .sort((analiseA, analiseB) => compararAnalises(analiseA, analiseB, candidato));
}

// ----------------- RECOMENDAÇÃO DE ESTUDO -----------------

export function listarCompetenciasFaltantes(candidato, vaga) {
    return vaga.calcularCompatibilidade(candidato).competenciasFaltantes;
}

export function gerarRecomendacao(candidato, analisesOrdenadas) {
    const vagasPrioritarias = analisesOrdenadas.slice(0, 3);

    const frequenciaCompetencias = vagasPrioritarias
        .flatMap((analise) => listarCompetenciasFaltantes(candidato, analise.vaga))
        .reduce((frequencias, competencia) => {
            frequencias[competencia] = (frequencias[competencia] || 0) + 1;
            return frequencias;
        }, {});

    return Object.entries(frequenciaCompetencias)
        .sort((competenciaA, competenciaB) => {
            const diferenca = competenciaB[1] - competenciaA[1];
            return diferenca !== 0
                ? diferenca
                : competenciaA[0].localeCompare(competenciaB[0], "pt-BR");
        })
        .map(([competencia, frequencia]) => ({ competencia, frequencia }));
}

// ----------------- CALLBACK -----------------

export function finalizarAnalise(nomeCandidato, callback) {
    return callback(nomeCandidato);
}

export function exibirMensagemFinal(nome) {
    return `Olá, ${nome}! Encontramos oportunidades relacionadas ao seu perfil.`;
}

// ----------------- CLOSURE -----------------

export function criarContadorDeAnalises() {
    let total = 0;

    return function contarAnalise() {
        total += 1;
        return total;
    };
}
