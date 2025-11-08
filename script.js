class GerenciadorTarefas {
    constructor() {
        this.tarefas = this.carregarTarefas();
        this.filtroAtual = 'todas';
        this.inicializarElementos();
        this.configurarEventos();
        this.renderizarTarefas();
        this.atualizarEstatisticas();
    }

    inicializarElementos() {
        this.formTarefa = document.getElementById('form-tarefa');
        this.inputTarefa = document.getElementById('input-tarefa');
        this.listaTarefas = document.getElementById('lista-tarefas');
        this.botoesFiltro = document.querySelectorAll('.filtro-btn');
        this.contadorTotal = document.getElementById('total-tarefas');
        this.contadorPendentes = document.getElementById('tarefas-pendentes');
        this.contadorConcluidas = document.getElementById('tarefas-concluidas');
    }

    configurarEventos() {
        // Evento do formulário
        this.formTarefa.addEventListener('submit', (e) => {
            e.preventDefault();
            this.adicionarTarefa();
        });

        // Eventos dos filtros
        this.botoesFiltro.forEach(botao => {
            botao.addEventListener('click', (e) => {
                this.alterarFiltro(e.target.dataset.filtro);
            });
        });
    }

    carregarTarefas() {
        const tarefasSalvas = localStorage.getItem('tarefas');
        return tarefasSalvas ? JSON.parse(tarefasSalvas) : [];
    }

    salvarTarefas() {
        localStorage.setItem('tarefas', JSON.stringify(this.tarefas));
    }

    adicionarTarefa() {
        const texto = this.inputTarefa.value.trim();
        
        if (texto === '') {
            alert('Por favor, digite uma tarefa!');
            return;
        }

        const novaTarefa = {
            id: Date.now(),
            texto: texto,
            concluida: false,
            dataCriacao: new Date().toISOString()
        };

        this.tarefas.push(novaTarefa);
        this.salvarTarefas();
        this.renderizarTarefas();
        this.atualizarEstatisticas();
        this.inputTarefa.value = '';
        this.inputTarefa.focus();
    }

    alternarConclusao(id) {
        this.tarefas = this.tarefas.map(tarefa => {
            if (tarefa.id === id) {
                return { ...tarefa, concluida: !tarefa.concluida };
            }
            return tarefa;
        });
        
        this.salvarTarefas();
        this.renderizarTarefas();
        this.atualizarEstatisticas();
    }

    excluirTarefa(id) {
        if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
            this.tarefas = this.tarefas.filter(tarefa => tarefa.id !== id);
            this.salvarTarefas();
            this.renderizarTarefas();
            this.atualizarEstatisticas();
        }
    }

    alterarFiltro(filtro) {
        this.filtroAtual = filtro;
        
        // Atualizar botões ativos
        this.botoesFiltro.forEach(botao => {
            botao.classList.toggle('ativo', botao.dataset.filtro === filtro);
        });
        
        this.renderizarTarefas();
    }

    obterTarefasFiltradas() {
        switch (this.filtroAtual) {
            case 'pendentes':
                return this.tarefas.filter(tarefa => !tarefa.concluida);
            case 'concluidas':
                return this.tarefas.filter(tarefa => tarefa.concluida);
            default:
                return this.tarefas;
        }
    }

    renderizarTarefas() {
        const tarefasFiltradas = this.obterTarefasFiltradas();
        
        this.listaTarefas.innerHTML = '';
        
        if (tarefasFiltradas.length === 0) {
            const mensagem = document.createElement('li');
            mensagem.textContent = 'Nenhuma tarefa encontrada.';
            mensagem.style.textAlign = 'center';
            mensagem.style.color = '#666';
            mensagem.style.padding = '20px';
            this.listaTarefas.appendChild(mensagem);
            return;
        }
        
        tarefasFiltradas.forEach(tarefa => {
            const item = document.createElement('li');
            item.className = `tarefa-item ${tarefa.concluida ? 'concluida' : ''}`;
            
            item.innerHTML = `
                <input type="checkbox" class="tarefa-checkbox" ${tarefa.concluida ? 'checked' : ''}>
                <span class="tarefa-texto">${tarefa.texto}</span>
                <button class="tarefa-delete">Excluir</button>
            `;
            
            // Eventos da tarefa
            const checkbox = item.querySelector('.tarefa-checkbox');
            const botaoExcluir = item.querySelector('.tarefa-delete');
            
            checkbox.addEventListener('change', () => {
                this.alternarConclusao(tarefa.id);
            });
            
            botaoExcluir.addEventListener('click', () => {
                this.excluirTarefa(tarefa.id);
            });
            
            this.listaTarefas.appendChild(item);
        });
    }

    atualizarEstatisticas() {
        const total = this.tarefas.length;
        const concluidas = this.tarefas.filter(tarefa => tarefa.concluida).length;
        const pendentes = total - concluidas;
        
        this.contadorTotal.textContent = total;
        this.contadorConcluidas.textContent = concluidas;
        this.contadorPendentes.textContent = pendentes;
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new GerenciadorTarefas();
});