const PRAZO_PADRAO_DIAS = 14;
const INTERVALO_AVISOS_MS = 60_000;
const SITUACOES = {
    ABERTO: '<span class="selo aberto">Em aberto</span>',
    ATRASADO: '<span class="selo atrasado">Atrasado</span>',
    DEVOLVIDO: '<span class="selo ok">Devolvido</span>'
};

let ultimaConsultaAvisos = 0;
let ultimoConteudoAvisos = "";
let cacheLeitores = [];
let cacheEmprestimos = [];
let leitorHistoricoAtual = null;

async function api(url, dados) {
    const opcoes = dados ? { method: "POST", body: new URLSearchParams(dados) } : {};
    const resposta = await fetch(url, opcoes);
    if (resposta.status === 401) {
        location.href = "/login.html";
        throw new Error("Sessão expirada.");
    }
    const corpo = await resposta.json();
    if (!resposta.ok) {
        throw new Error(corpo.erro);
    }
    return corpo;
}

function avisar(mensagem, tipo) {
    const aviso = document.getElementById("aviso");
    aviso.textContent = mensagem;
    aviso.className = tipo;
    aviso.hidden = false;
    clearTimeout(avisar.timer);
    avisar.timer = setTimeout(() => aviso.hidden = true, 4000);
}

function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

function formatarData(iso) {
    const [ano, mes, dia] = iso.split("-");
    return `${dia}/${mes}/${ano}`;
}

function hojeMais(dias) {
    const data = new Date();
    data.setDate(data.getDate() + dias);
    return data.toLocaleDateString("sv-SE");
}

function linhaVazia(colunas, texto) {
    return `<tr><td colspan="${colunas}" class="vazio">${texto}</td></tr>`;
}

async function atualizarAvisosVencimento() {
    const consulta = ++ultimaConsultaAvisos;
    try {
        const avisos = await api("/api/emprestimos/avisos");
        if (consulta !== ultimaConsultaAvisos) {
            return;
        }

        const painel = document.getElementById("avisos-vencimento");
        const resumo = document.getElementById("resumo-vencimento");
        const lista = document.getElementById("lista-vencimento");
        const titulo = avisos.length === 1 ? "1 empréstimo perto do vencimento"
            : `${avisos.length} empréstimos perto do vencimento`;
        painel.hidden = avisos.length === 0;
        if (resumo.textContent !== titulo) {
            resumo.textContent = titulo;
        }
        const conteudo = avisos.map(aviso => {
            const prazo = aviso.diasRestantes === 0 ? "Vence hoje"
                : aviso.diasRestantes === 1 ? "Vence amanhã" : `Vence em ${aviso.diasRestantes} dias`;
            return `<li><span id="aviso-emprestimo-${aviso.emprestimoId}">
                    <strong>${escapar(aviso.livro)}</strong> · ${escapar(aviso.leitor)}
                    · ${prazo} (${formatarData(aviso.prazo)})</span>
                <button type="button" class="link" data-ver-emprestimo="${aviso.emprestimoId}"
                    aria-describedby="aviso-emprestimo-${aviso.emprestimoId}">Ver empréstimo</button></li>`;
        }).join("");
        if (conteudo !== ultimoConteudoAvisos) {
            lista.innerHTML = conteudo;
            ultimoConteudoAvisos = conteudo;
        }
    } catch (e) {
        if (consulta === ultimaConsultaAvisos) {
            avisar(e.message, "erro");
        }
    }
}

async function carregarLivros() {
    const filtro = document.getElementById("filtro").value;
    const ordem = document.getElementById("ordem").value;
    const livros = await api(`/api/livros?filtro=${filtro}&ordem=${ordem}`);
    document.getElementById("tabela-livros").innerHTML = livros.length === 0
        ? linhaVazia(7, "Nenhum livro encontrado.")
        : livros.map(l => `
            <tr>
                <td>${escapar(l.titulo)}</td>
                <td>${escapar(l.autor)}</td>
                <td>${escapar(l.genero)}</td>
                <td class="num">${l.exemplares}</td>
                <td class="num">${l.disponiveis}</td>
                <td class="num">${l.emprestados}</td>
                <td>${l.disponiveis > 0
                    ? '<span class="selo ok">Disponível</span>'
                    : '<span class="selo atrasado">Indisponível</span>'}</td>
            </tr>`).join("");
}

function resetarFormLeitor() {
    const form = document.getElementById("form-leitor");
    form.reset();
    form.id.value = "";
    document.getElementById("btn-salvar-leitor").textContent = "Cadastrar leitor";
    document.getElementById("btn-cancelar-leitor").hidden = true;
}

function preencherFormLeitor(leitor) {
    const form = document.getElementById("form-leitor");
    form.id.value = leitor.id;
    form.nome.value = leitor.nome;
    form.cpf.value = leitor.cpf;
    form.email.value = leitor.email;
    form.telefone.value = leitor.telefone;
    form.endereco.value = leitor.endereco;
    document.getElementById("btn-salvar-leitor").textContent = "Salvar alterações";
    document.getElementById("btn-cancelar-leitor").hidden = false;
    form.nome.focus();
}

async function carregarLeitores() {
    const busca = document.getElementById("busca-leitor").value.trim();
    const url = busca ? `/api/leitores?busca=${encodeURIComponent(busca)}` : "/api/leitores";
    cacheLeitores = await api(url);
    document.getElementById("tabela-leitores").innerHTML = cacheLeitores.length === 0
        ? linhaVazia(7, "Nenhum leitor encontrado.")
        : cacheLeitores.map(l => `
            <tr>
                <td>${escapar(l.nome)}</td>
                <td>${escapar(l.cpf)}</td>
                <td>${l.email ? escapar(l.email) : "—"}</td>
                <td>${l.telefone ? escapar(l.telefone) : "—"}</td>
                <td>${l.endereco ? escapar(l.endereco) : "—"}</td>
                <td>${l.ativo
                    ? '<span class="selo ok">Ativo</span>'
                    : '<span class="selo atrasado">Inativo</span>'}</td>
                <td class="acoes">
                    <button type="button" class="link" data-acao="historico" data-id="${l.id}">Histórico</button>
                    <button type="button" class="link" data-acao="editar" data-id="${l.id}">Editar</button>
                    <button type="button" class="link" data-acao="status" data-id="${l.id}" data-ativo="${!l.ativo}">
                        ${l.ativo ? "Desativar" : "Ativar"}</button>
                    <button type="button" class="link perigo" data-acao="remover" data-id="${l.id}">Remover</button>
                </td>
            </tr>`).join("");

    if (leitorHistoricoAtual) {
        const atualizado = cacheLeitores.find(l => l.id === leitorHistoricoAtual.id);
        if (atualizado) {
            leitorHistoricoAtual = atualizado;
            await carregarHistoricoLeitor(atualizado);
        }
    }
}

async function carregarHistoricoLeitor(leitor) {
    leitorHistoricoAtual = leitor;
    const historico = await api(`/api/leitores/historico?leitorId=${leitor.id}`);
    const painel = document.getElementById("painel-historico");
    document.getElementById("titulo-historico").textContent = `Histórico de empréstimos — ${leitor.nome} (${leitor.cpf})`;

    const ativos = historico.filter(e => e.situacao !== "DEVOLVIDO").length;
    const atrasados = historico.filter(e => e.situacao === "ATRASADO").length;
    const devolvidos = historico.filter(e => e.situacao === "DEVOLVIDO").length;
    document.getElementById("resumo-historico").textContent =
        `Total: ${historico.length} · Em aberto: ${ativos} · Atrasados: ${atrasados} · Devolvidos: ${devolvidos}`;

    document.getElementById("tabela-historico").innerHTML = historico.length === 0
        ? linhaVazia(6, "Este leitor ainda não possui empréstimos registrados.")
        : historico.map(e => `
            <tr>
                <td>${escapar(e.livro)}</td>
                <td>${escapar(e.exemplar)}</td>
                <td>${formatarData(e.dataEmprestimo)}</td>
                <td>${formatarData(e.dataPrevista)}</td>
                <td>${SITUACOES[e.situacao]}</td>
                <td>${e.dataDevolucao ? formatarData(e.dataDevolucao) : `
                    <button type="button" data-emprestimo-id="${e.id}"
                        data-leitor-id="${e.leitorId}" data-exemplar-id="${e.exemplarId}">Devolver</button>`}</td>
            </tr>`).join("");
    painel.hidden = false;
}

function renderizarEmprestimos() {
    const filtro = document.getElementById("filtro-emprestimos").value;
    const filtrados = cacheEmprestimos.filter(e => {
        if (filtro === "ATIVOS") {
            return e.situacao !== "DEVOLVIDO";
        }
        if (filtro === "ATRASADO") {
            return e.situacao === "ATRASADO";
        }
        if (filtro === "DEVOLVIDO") {
            return e.situacao === "DEVOLVIDO";
        }
        return true;
    });

    document.getElementById("tabela-emprestimos").innerHTML = filtrados.length === 0
        ? linhaVazia(7, "Nenhum empréstimo encontrado.")
        : filtrados.map(e => `
            <tr id="emprestimo-${e.id}" tabindex="-1">
                <td>${escapar(e.leitor)}</td>
                <td>${escapar(e.livro)}</td>
                <td>${escapar(e.exemplar)}</td>
                <td>${formatarData(e.dataEmprestimo)}</td>
                <td>${formatarData(e.dataPrevista)}</td>
                <td>${SITUACOES[e.situacao]}</td>
                <td>${e.dataDevolucao ? formatarData(e.dataDevolucao) : `
                    <button type="button" data-emprestimo-id="${e.id}"
                        data-leitor-id="${e.leitorId}" data-exemplar-id="${e.exemplarId}">Devolver</button>`}</td>
            </tr>`).join("");
}

async function carregarEmprestimos() {
    const [leitores, livros, emprestimos] = await Promise.all([
        api("/api/leitores?ativos=true"),
        api("/api/livros?filtro=DISPONIVEIS&ordem=TITULO"),
        api("/api/emprestimos")
    ]);

    document.getElementById("select-leitores").innerHTML = leitores.length === 0
        ? '<option value="">Nenhum leitor ativo</option>'
        : leitores.map(l => `<option value="${l.id}">${escapar(l.nome)} (${l.cpf})</option>`).join("");
    document.getElementById("livros-disponiveis").innerHTML = livros.length === 0
        ? '<option value="">Nenhum livro disponível</option>'
        : livros.map(l => `<option value="${l.id}">${escapar(l.titulo)} (${l.disponiveis} disp.)</option>`).join("");

    cacheEmprestimos = emprestimos;
    renderizarEmprestimos();
}

async function carregarRelatorioCirculacao() {
    const mesRelatorio = document.getElementById("mes-relatorio");
    mesRelatorio.max = hojeMais(0).slice(0, 7);
    if (!mesRelatorio.value) {
        mesRelatorio.value = mesRelatorio.max;
    }

    const relatorio = await api("/api/relatorios/circulacao");
    document.getElementById("total-ativos").textContent = relatorio.ativos;
    document.getElementById("total-atrasados").textContent = relatorio.atrasados;
    document.getElementById("tabela-circulacao").innerHTML = relatorio.porMes.length === 0
        ? linhaVazia(2, "Nenhum empréstimo registrado.")
        : relatorio.porMes.map(({ mes, quantidade }) => `
            <tr>
                <td>${mes.slice(-2)}/${mes.slice(0, -3)}</td>
                <td class="num">${quantidade}</td>
            </tr>`).join("");
}

function trocarAba(nome) {
    const carregar = {
        acervo: carregarLivros,
        leitores: carregarLeitores,
        emprestimos: carregarEmprestimos,
        relatorios: carregarRelatorioCirculacao
    };
    document.querySelectorAll(".aba").forEach(aba => aba.classList.toggle("ativa", aba.dataset.aba === nome));
    document.querySelectorAll("main section").forEach(secao => secao.hidden = secao.id !== nome);
    return carregar[nome]().catch(e => avisar(e.message, "erro"));
}

function prepararDatas() {
    const form = document.getElementById("form-emprestimo");
    form.dataEmprestimo.value = hojeMais(0);
    form.dataPrevista.value = hojeMais(PRAZO_PADRAO_DIAS);
}

async function registrarDevolucao(botao) {
    const { emprestimoId, leitorId, exemplarId } = botao.dataset;
    botao.disabled = true;
    try {
        await api("/api/devolucoes", { emprestimoId, leitorId, exemplarId });
    } catch (e) {
        botao.disabled = false;
        avisar(e.message, "erro");
        return;
    }

    avisar("Devolução registrada.", "sucesso");
    atualizarAvisosVencimento();
    const tarefas = [carregarEmprestimos(), carregarLivros()];
    if (leitorHistoricoAtual) {
        tarefas.push(carregarHistoricoLeitor(leitorHistoricoAtual));
    }
    Promise.all(tarefas).catch(() =>
        avisar("Devolução registrada. Atualize a página para ver os dados.", "sucesso"));
}

document.querySelectorAll(".aba").forEach(aba => aba.addEventListener("click", () => trocarAba(aba.dataset.aba)));
document.getElementById("lista-vencimento").addEventListener("click", async evento => {
    const botao = evento.target.closest("button[data-ver-emprestimo]");
    if (botao) {
        document.getElementById("filtro-emprestimos").value = "TODOS";
        await trocarAba("emprestimos");
        document.getElementById(`emprestimo-${botao.dataset.verEmprestimo}`)?.focus();
    }
});
document.getElementById("filtro").addEventListener("change", carregarLivros);
document.getElementById("ordem").addEventListener("change", carregarLivros);
document.getElementById("filtro-emprestimos").addEventListener("change", renderizarEmprestimos);
document.getElementById("busca-leitor").addEventListener("input", () => {
    carregarLeitores().catch(e => avisar(e.message, "erro"));
});

document.getElementById("form-livro").addEventListener("submit", async evento => {
    evento.preventDefault();
    const form = evento.target;
    try {
        const livro = await api("/api/livros", new FormData(form));
        form.reset();
        avisar(`"${livro.titulo}" cadastrado.`, "sucesso");
        carregarLivros();
    } catch (e) {
        avisar(e.message, "erro");
    }
});

document.getElementById("form-leitor").addEventListener("submit", async evento => {
    evento.preventDefault();
    const form = evento.target;
    const dados = new FormData(form);
    const editando = Boolean(form.id.value);
    try {
        const leitor = await api(editando ? "/api/leitores/atualizar" : "/api/leitores", dados);
        resetarFormLeitor();
        avisar(editando ? `Dados de "${leitor.nome}" atualizados.` : `Leitor "${leitor.nome}" cadastrado.`, "sucesso");
        carregarLeitores();
    } catch (e) {
        avisar(e.message, "erro");
    }
});

document.getElementById("btn-cancelar-leitor").addEventListener("click", resetarFormLeitor);
document.getElementById("btn-fechar-historico").addEventListener("click", () => {
    leitorHistoricoAtual = null;
    document.getElementById("painel-historico").hidden = true;
});

document.getElementById("tabela-leitores").addEventListener("click", async evento => {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) {
        return;
    }
    const id = Number(botao.dataset.id);
    const leitor = cacheLeitores.find(l => l.id === id);
    if (!leitor) {
        return;
    }

    const acao = botao.dataset.acao;
    try {
        if (acao === "editar") {
            preencherFormLeitor(leitor);
        } else if (acao === "historico") {
            await carregarHistoricoLeitor(leitor);
            document.getElementById("painel-historico").scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else if (acao === "status") {
            const ativo = botao.dataset.ativo === "true";
            await api("/api/leitores/status", { id, ativo });
            avisar(`Leitor "${leitor.nome}" ${ativo ? "ativado" : "desativado"}.`, "sucesso");
            await carregarLeitores();
        } else if (acao === "remover") {
            if (!confirm(`Remover o leitor "${leitor.nome}"?`)) {
                return;
            }
            await api("/api/leitores/remover", { id });
            if (leitorHistoricoAtual?.id === id) {
                leitorHistoricoAtual = null;
                document.getElementById("painel-historico").hidden = true;
            }
            if (Number(document.getElementById("form-leitor").id.value) === id) {
                resetarFormLeitor();
            }
            avisar(`Leitor "${leitor.nome}" removido.`, "sucesso");
            await carregarLeitores();
        }
    } catch (e) {
        avisar(e.message, "erro");
    }
});

document.getElementById("form-emprestimo").addEventListener("submit", async evento => {
    evento.preventDefault();
    try {
        const emprestimo = await api("/api/emprestimos", new FormData(evento.target));
        avisar(`Exemplar ${emprestimo.exemplar} emprestado para ${emprestimo.leitor}.`, "sucesso");
        prepararDatas();
        carregarEmprestimos();
        atualizarAvisosVencimento();
    } catch (e) {
        avisar(e.message, "erro");
    }
});

document.getElementById("form-pdf").addEventListener("submit", async evento => {
    evento.preventDefault();
    const mes = document.getElementById("mes-relatorio").value;
    try {
        const resposta = await fetch(`/api/relatorios/circulacao/pdf?mes=${encodeURIComponent(mes)}`);
        if (resposta.status === 401) {
            location.href = "/login.html";
            return;
        }
        if (!resposta.ok) {
            const corpo = await resposta.json();
            throw new Error(corpo.erro || "Erro ao gerar PDF.");
        }
        const blob = await resposta.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `relatorio-circulacao-${mes}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    } catch (e) {
        avisar(e.message, "erro");
    }
});

document.getElementById("sair").addEventListener("click", async () => {
    await api("/api/logout", {});
    location.href = "/login.html";
});

document.getElementById("tabela-emprestimos").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-emprestimo-id]");
    if (botao) {
        registrarDevolucao(botao);
    }
});

document.getElementById("tabela-historico").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-emprestimo-id]");
    if (botao) {
        registrarDevolucao(botao);
    }
});

api("/api/sessao").then(sessao => {
    if (!sessao.logado) {
        location.href = "/login.html";
        return;
    }
    document.getElementById("nome-usuario").textContent = sessao.nome;
    prepararDatas();
    trocarAba("acervo");
    atualizarAvisosVencimento();
    const consultarSeVisivel = () => {
        if (!document.hidden) {
            atualizarAvisosVencimento();
        }
    };
    setInterval(consultarSeVisivel, INTERVALO_AVISOS_MS);
    document.addEventListener("visibilitychange", consultarSeVisivel);
});
