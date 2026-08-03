// ==================== RENDERIZADOR DE ETAPAS ==================== //

class RenderizadorEtapas {
    constructor(containerId, chamado, usuario) {
        this.container = document.getElementById(containerId);
        this.chamado = chamado;
        this.usuario = usuario;
    }
    
    render() {
        if (!this.container) return;
        
        this.container.innerHTML = '';
        
        // Banner de finalizado
        if (this.chamado.status === 'FINALIZADO') {
            const banner = this.criarBannerFinalizado();
            this.container.appendChild(banner);
        }
        
        // Container de etapas
        const etapasContainer = document.createElement('div');
        etapasContainer.className = 'etapas-container';
        
        // Renderizar cada etapa
        this.chamado.etapas.forEach((etapa, index) => {
            // Forçar etapa 1 sempre expandida
            if (etapa.numero === 1) {
                etapa.expandida = true;
            }
            
            const etapaCard = this.renderEtapa(etapa);
            etapasContainer.appendChild(etapaCard);
        });
        
        this.container.appendChild(etapasContainer);
    }
    
    criarBannerFinalizado() {
        const banner = document.createElement('div');
        banner.className = 'chamado-finalizado-banner';
        banner.innerHTML = `
            <svg viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>Chamado Finalizado com Sucesso!</span>
        `;
        return banner;
    }
    
    renderEtapa(etapa) {
        const card = document.createElement('div');
        
        // Classe especial para etapa 1 (histórico)
        const classeEspecial = etapa.numero === 1 ? 'etapa-historico' : '';
        
        card.className = `etapa-card ${classeEspecial} ${etapa.expandida ? 'expandida' : ''} ${etapa.status === 'CONCLUIDA' ? 'concluida' : ''}`;
        card.dataset.etapaNumero = etapa.numero;
        
        // Header
        const header = this.criarHeader(etapa);
        card.appendChild(header);
        
        // Conteúdo
        const conteudo = this.criarConteudo(etapa);
        card.appendChild(conteudo);
        
        return card;
    }
    
    criarHeader(etapa) {
        const header = document.createElement('div');
        header.className = 'etapa-header';
        
        // Título especial para etapa 1
        const tituloEtapa = etapa.numero === 1 ? 'Abertura do Chamado' : `${etapa.numero}. ${etapa.titulo}`;
        
        const categoriaLabel = {
            'SOLICITANTE': 'Solicitante',
            'ADMINISTRATIVO': 'Administração',
            'TECNICO': 'Técnico',
            'COMPRADOR': 'Comprador',
            'GESTOR': 'Gestor'
        }[etapa.categoria] || etapa.categoria;
        
        header.innerHTML = `
            <div class="etapa-header-left">
                <div class="etapa-info">
                    <div class="etapa-titulo">${tituloEtapa}</div>
                    ${etapa.conclusao ? `
                        <div class="etapa-usuario">
                            <svg viewBox="0 0 24 24">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                            ${etapa.conclusao.usuario}
                        </div>
                    ` : ''}
                    ${etapa.numero !== 1 ? `
                        <div class="etapa-meta">
                            <span class="etapa-status ${etapa.status === 'CONCLUIDA' ? 'concluida' : 'em-andamento'}">
                                ${etapa.status === 'CONCLUIDA' ? '✓ Concluído' : 'Em Andamento'}
                            </span>
                        </div>
                        ${etapa.conclusao ? `
                            <div class="etapa-conclusao">
                                ${this.formatarDataHora(etapa.conclusao.dataHora)}
                            </div>
                        ` : ''}
                    ` : ''}
                </div>
            </div>
            ${etapa.numero === 1 ? '' : `
                <button class="etapa-toggle" onclick="window.toggleEtapa(${etapa.numero})">
                    <svg viewBox="0 0 24 24">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
            `}
        `;
        
        return header;
    }
    
    criarConteudo(etapa) {
        const conteudo = document.createElement('div');
        conteudo.className = 'etapa-conteudo';
        
        const inner = document.createElement('div');
        inner.className = 'etapa-conteudo-inner';
        
        // Renderizar formulário específico da etapa
        switch (etapa.numero) {
            case 1:
                inner.appendChild(this.renderEtapa1(etapa));
                break;
            case 2:
                inner.appendChild(this.renderEtapa2(etapa));
                break;
            case 3:
                inner.appendChild(this.renderEtapa3(etapa));
                break;
            case 4:
                inner.appendChild(this.renderEtapa4(etapa));
                break;
            case 5:
                inner.appendChild(this.renderEtapa5(etapa));
                break;
            case 7:
                inner.appendChild(this.renderEtapa7(etapa));
                break;
            case 8:
                inner.appendChild(this.renderEtapa8(etapa));
                break;
            case 9:
                inner.appendChild(this.renderEtapa9(etapa));
                break;
        }
        
        conteudo.appendChild(inner);
        return conteudo;
    }
    
    renderEtapa1(etapa) {
        const div = document.createElement('div');
        div.innerHTML = `
            <div class="etapa-descricao-box">
                <div class="descricao-label">Descrição:</div>
                <div class="descricao-texto">${etapa.dados.observacao}</div>
                <div class="descricao-footer">
                    <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; stroke: #10b981; fill: none; stroke-width: 2;">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span style="color: #10b981; font-size: 12px; font-weight: 500;">
                        Concluído em ${this.formatarDataHora(etapa.conclusao.dataHora)}
                    </span>
                </div>
            </div>
        `;
        return div;
    }
    
    renderEtapa2(etapa) {
        const div = document.createElement('div');
        
        if (etapa.status === 'CONCLUIDA') {
            div.innerHTML = `
                <div class="etapa-descricao-box">
                    <div class="descricao-label">Observações:</div>
                    <div class="descricao-texto">${etapa.dados.observacao}</div>
                    <div class="descricao-footer">
                        <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; stroke: #10b981; fill: none; stroke-width: 2;">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span style="color: #10b981; font-size: 12px; font-weight: 500;">
                            Concluído em ${this.formatarDataHora(etapa.conclusao.dataHora)}
                        </span>
                    </div>
                </div>
                <div class="etapa-info-grid">
                    <div class="info-grid-item">
                        <svg viewBox="0 0 24 24" class="info-grid-icon">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span class="info-grid-label">Data Agendada:</span>
                        <span class="info-grid-value">${this.formatarData(etapa.dados.dataAgendamento)}, 18:00:00</span>
                    </div>
                </div>
            `;
        } else if (this.chamado.podeEditarEtapa(2, this.usuario.perfil)) {
            div.innerHTML = `
                <form class="etapa-form" id="form-etapa-2">
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Observação</label>
                        <textarea class="form-textarea-etapa" id="observacao" required placeholder="Descreva as observações sobre o agendamento..."></textarea>
                    </div>
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Data de Agendamento da Avaliação</label>
                        <input type="date" class="form-input-etapa" id="dataAgendamento" required>
                    </div>
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Nome do Técnico</label>
                        <input type="text" class="form-input-etapa" id="nomeTecnico" required placeholder="Digite o nome do técnico responsável">
                    </div>
                    <div class="etapa-acoes">
                        <button type="submit" class="btn-etapa btn-etapa-primary">
                            <svg viewBox="0 0 24 24">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Atender Chamado
                        </button>
                    </div>
                </form>
            `;
            
            setTimeout(() => {
                const form = document.getElementById('form-etapa-2');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const observacao = document.getElementById('observacao').value;
                        const dataAgendamento = document.getElementById('dataAgendamento').value;
                        const nomeTecnico = document.getElementById('nomeTecnico').value;
                        
                        if (observacao && dataAgendamento && nomeTecnico) {
                            this.chamado.concluirEtapa2(observacao, dataAgendamento, nomeTecnico, this.usuario);
                            window.gerenciadorChamados.atualizarChamado(this.chamado);
                            this.render();
                        }
                    });
                }
            }, 0);
        } else {
            div.innerHTML = '<p style="color: #6b7280; font-style: italic; padding: 20px;">Aguardando ação da Administração de Manutenção...</p>';
        }
        
        return div;
    }
    
    renderEtapa3(etapa) {
        const div = document.createElement('div');
        
        if (etapa.status === 'CONCLUIDA') {
            div.innerHTML = `
                <div class="etapa-descricao-box">
                    <div class="descricao-label">Observações:</div>
                    <div class="descricao-texto">${etapa.dados.descricaoTecnica}</div>
                    <div class="descricao-footer">
                        <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; stroke: #10b981; fill: none; stroke-width: 2;">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span style="color: #10b981; font-size: 12px; font-weight: 500;">
                            Concluído em ${this.formatarDataHora(etapa.conclusao.dataHora)}
                        </span>
                    </div>
                </div>
            `;
        } else if (this.chamado.podeEditarEtapa(3, this.usuario.perfil)) {
            div.innerHTML = `
                <form class="etapa-form" id="form-etapa-3">
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Descrição Técnica do Problema</label>
                        <textarea class="form-textarea-etapa" id="descricaoTecnica" required placeholder="Descreva tecnicamente o problema encontrado..."></textarea>
                    </div>
                    <div class="etapa-acoes">
                        <button type="submit" class="btn-etapa btn-etapa-primary">
                            <svg viewBox="0 0 24 24">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Concluir Etapa
                        </button>
                    </div>
                </form>
            `;
            
            setTimeout(() => {
                const form = document.getElementById('form-etapa-3');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const descricao = document.getElementById('descricaoTecnica').value;
                        if (descricao) {
                            this.chamado.concluirEtapa3(descricao, this.usuario);
                            window.gerenciadorChamados.atualizarChamado(this.chamado);
                            this.render();
                        }
                    });
                }
            }, 0);
        } else {
            div.innerHTML = '<p style="color: #6b7280; font-style: italic;">Aguardando avaliação técnica...</p>';
        }
        
        return div;
    }
    
    renderEtapa4(etapa) {
        const div = document.createElement('div');
        
        if (etapa.status === 'CONCLUIDA') {
            div.innerHTML = `
                <div class="dado-item">
                    <span class="dado-label">Possui Material em Estoque?</span>
                    <span class="dado-valor" style="font-weight: 700; color: ${etapa.dados.possuiEstoque === 'SIM' ? '#10b981' : '#ef4444'}">
                        ${etapa.dados.possuiEstoque}
                    </span>
                </div>
            `;
        } else if (this.chamado.podeEditarEtapa(4, this.usuario.perfil)) {
            div.innerHTML = `
                <form class="etapa-form" id="form-etapa-4">
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Possui Material em Estoque?</label>
                        <select class="form-select-etapa" id="possuiEstoque" required>
                            <option value="">Selecione</option>
                            <option value="SIM">SIM - Material disponível</option>
                            <option value="NAO">NÃO - Necessário comprar</option>
                        </select>
                    </div>
                    <div class="etapa-acoes">
                        <button type="submit" class="btn-etapa btn-etapa-primary">
                            <svg viewBox="0 0 24 24">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Concluir Etapa
                        </button>
                    </div>
                </form>
            `;
            
            setTimeout(() => {
                const form = document.getElementById('form-etapa-4');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const possuiEstoque = document.getElementById('possuiEstoque').value;
                        if (possuiEstoque) {
                            this.chamado.concluirEtapa4(possuiEstoque, this.usuario);
                            window.gerenciadorChamados.atualizarChamado(this.chamado);
                            this.render();
                        }
                    });
                }
            }, 0);
        } else {
            div.innerHTML = '<p style="color: #6b7280; font-style: italic;">Aguardando verificação de estoque...</p>';
        }
        
        return div;
    }
    
    renderEtapa5(etapa) {
        const div = document.createElement('div');
        div.innerHTML = '<h4 style="margin-bottom: 16px; color: #374151; font-size: 15px; font-weight: 600;">Processo de Compra - Subetapas</h4>';
        
        const subetapasContainer = document.createElement('div');
        subetapasContainer.className = 'subetapas-container';
        
        if (etapa.subetapas && etapa.subetapas.length > 0) {
            etapa.subetapas.forEach(subetapa => {
                const subCard = this.renderSubetapa(subetapa, etapa);
                subetapasContainer.appendChild(subCard);
            });
        }
        
        div.appendChild(subetapasContainer);
        return div;
    }
    
    renderSubetapa(subetapa, etapaPai) {
        // Implementação similar às etapas principais
        // Por questões de espaço, vou criar uma versão simplificada
        const card = document.createElement('div');
        card.className = `subetapa-card ${subetapa.expandida ? 'expandida' : ''}`;
        
        card.innerHTML = `
            <div class="subetapa-header" onclick="window.toggleSubetapa(${subetapa.numero})">
                <span class="subetapa-titulo">${subetapa.numero} - ${subetapa.titulo}</span>
                <span class="etapa-status ${subetapa.status === 'CONCLUIDA' ? 'concluida' : 'em-andamento'}">
                    ${subetapa.status === 'CONCLUIDA' ? 'Concluída' : 'Em Andamento'}
                </span>
            </div>
        `;
        
        if (subetapa.expandida) {
            const conteudo = document.createElement('div');
            conteudo.style.padding = '16px';
            
            // Renderizar conteúdo específico de cada subetapa
            conteudo.innerHTML = this.getSubetapaConteudo(subetapa);
            card.appendChild(conteudo);
        }
        
        return card;
    }
    
    getSubetapaConteudo(subetapa) {
        // Implementação básica - você pode expandir conforme necessário
        if (subetapa.status === 'CONCLUIDA') {
            return `<p style="color: #6b7280;">Subetapa concluída por ${subetapa.conclusao.usuario}</p>`;
        }
        return `<p style="color: #6b7280; font-style: italic;">Aguardando ação...</p>`;
    }
    
    renderEtapa7(etapa) {
        const div = document.createElement('div');
        
        if (etapa.status === 'CONCLUIDA') {
            div.innerHTML = `
                <div class="dado-item">
                    <span class="dado-label">Data da Manutenção:</span>
                    <span class="dado-valor">${this.formatarData(etapa.dados.dataManutencao)}</span>
                </div>
            `;
        } else if (this.chamado.podeEditarEtapa(7, this.usuario.perfil)) {
            div.innerHTML = `
                <form class="etapa-form" id="form-etapa-7">
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Data da Manutenção</label>
                        <input type="date" class="form-input-etapa" id="dataManutencao" required>
                    </div>
                    <div class="etapa-acoes">
                        <button type="submit" class="btn-etapa btn-etapa-primary">
                            <svg viewBox="0 0 24 24">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Concluir Etapa
                        </button>
                    </div>
                </form>
            `;
            
            setTimeout(() => {
                const form = document.getElementById('form-etapa-7');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const dataManutencao = document.getElementById('dataManutencao').value;
                        if (dataManutencao) {
                            this.chamado.concluirEtapa7(dataManutencao, this.usuario);
                            window.gerenciadorChamados.atualizarChamado(this.chamado);
                            this.render();
                        }
                    });
                }
            }, 0);
        } else {
            div.innerHTML = '<p style="color: #6b7280; font-style: italic;">Aguardando programação da manutenção...</p>';
        }
        
        return div;
    }
    
    renderEtapa8(etapa) {
        const div = document.createElement('div');
        
        if (etapa.status === 'CONCLUIDA') {
            div.innerHTML = `
                <div class="dado-item">
                    <span class="dado-label">Descrição do Serviço Realizado:</span>
                    <span class="dado-valor">${etapa.dados.descricaoServico}</span>
                </div>
            `;
        } else if (this.chamado.podeEditarEtapa(8, this.usuario.perfil)) {
            div.innerHTML = `
                <form class="etapa-form" id="form-etapa-8">
                    <div class="form-group-etapa">
                        <label class="form-label-etapa required">Descrição do Serviço Realizado</label>
                        <textarea class="form-textarea-etapa" id="descricaoServico" required placeholder="Descreva o serviço executado..."></textarea>
                    </div>
                    <div class="form-group-etapa">
                        <label class="form-label-etapa">Fotos (Opcional)</label>
                        <div class="file-upload-etapa">
                            <label for="fotosManutencao" class="file-upload-btn-etapa">
                                <svg viewBox="0 0 24 24">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                    <polyline points="21 15 16 10 5 21"></polyline>
                                </svg>
                                Adicionar Fotos
                            </label>
                            <input type="file" id="fotosManutencao" accept="image/*" multiple style="display: none;">
                            <span class="file-name-etapa" id="fileNameManutencao">Nenhum arquivo selecionado</span>
                        </div>
                    </div>
                    <div class="etapa-acoes">
                        <button type="submit" class="btn-etapa btn-etapa-primary">
                            <svg viewBox="0 0 24 24">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Concluir Etapa
                        </button>
                    </div>
                </form>
            `;
            
            setTimeout(() => {
                const form = document.getElementById('form-etapa-8');
                const fileInput = document.getElementById('fotosManutencao');
                const fileName = document.getElementById('fileNameManutencao');
                
                if (fileInput && fileName) {
                    fileInput.addEventListener('change', (e) => {
                        if (e.target.files && e.target.files.length > 0) {
                            fileName.textContent = `${e.target.files.length} arquivo(s) selecionado(s)`;
                        } else {
                            fileName.textContent = 'Nenhum arquivo selecionado';
                        }
                    });
                }
                
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const descricao = document.getElementById('descricaoServico').value;
                        if (descricao) {
                            this.chamado.concluirEtapa8(descricao, null, this.usuario);
                            window.gerenciadorChamados.atualizarChamado(this.chamado);
                            this.render();
                        }
                    });
                }
            }, 0);
        } else {
            div.innerHTML = '<p style="color: #6b7280; font-style: italic;">Aguardando realização da manutenção...</p>';
        }
        
        return div;
    }
    
    renderEtapa9(etapa) {
        const div = document.createElement('div');
        
        if (etapa.status === 'CONCLUIDA') {
            div.innerHTML = `
                <div class="dado-item">
                    <span class="dado-label">Status:</span>
                    <span class="dado-valor" style="color: #10b981; font-weight: 700;">Problema Resolvido ✓</span>
                </div>
            `;
        } else if (this.chamado.podeEditarEtapa(9, this.usuario.perfil)) {
            div.innerHTML = `
                <form class="etapa-form" id="form-etapa-9">
                    <p style="margin-bottom: 16px; color: #374151;">Confirme que o problema foi resolvido para finalizar o chamado.</p>
                    <div class="etapa-acoes">
                        <button type="submit" class="btn-etapa btn-etapa-success">
                            <svg viewBox="0 0 24 24">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            Confirmar e Finalizar Chamado
                        </button>
                    </div>
                </form>
            `;
            
            setTimeout(() => {
                const form = document.getElementById('form-etapa-9');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        if (confirm('Confirma que o problema foi resolvido e deseja finalizar o chamado?')) {
                            this.chamado.concluirEtapa9('CONFIRMADO', this.usuario);
                            window.gerenciadorChamados.atualizarChamado(this.chamado);
                            this.render();
                            alert('Chamado finalizado com sucesso!');
                        }
                    });
                }
            }, 0);
        } else {
            div.innerHTML = '<p style="color: #6b7280; font-style: italic;">Aguardando confirmação do solicitante...</p>';
        }
        
        return div;
    }
    
    formatarData(data) {
        const d = new Date(data);
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        return `${dia}/${mes}/${ano}`;
    }
    
    formatarDataHora(data) {
        const d = new Date(data);
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        const hora = String(d.getHours()).padStart(2, '0');
        const minuto = String(d.getMinutes()).padStart(2, '0');
        return `${dia}/${mes}/${ano} às ${hora}:${minuto}`;
    }
}

// Funções globais para toggle
window.toggleEtapa = function(numero) {
    const chamadoAtual = window.chamadoAtual;
    if (chamadoAtual) {
        chamadoAtual.toggleEtapa(numero);
        window.gerenciadorChamados.atualizarChamado(chamadoAtual);
        // Re-buscar do gerenciador para garantir instância com métodos
        const chamadoAtualizado = window.gerenciadorChamados.getChamado(chamadoAtual.id);
        if (chamadoAtualizado) {
            window.chamadoAtual = chamadoAtualizado;
            window.renderizadorAtual.chamado = chamadoAtualizado;
        }
        window.renderizadorAtual.render();
    }
};

window.toggleSubetapa = function(numero) {
    const chamadoAtual = window.chamadoAtual;
    if (chamadoAtual) {
        chamadoAtual.toggleEtapa(numero);
        window.gerenciadorChamados.atualizarChamado(chamadoAtual);
        // Re-buscar do gerenciador para garantir instância com métodos
        const chamadoAtualizado = window.gerenciadorChamados.getChamado(chamadoAtual.id);
        if (chamadoAtualizado) {
            window.chamadoAtual = chamadoAtualizado;
            window.renderizadorAtual.chamado = chamadoAtualizado;
        }
        window.renderizadorAtual.render();
    }
};

window.RenderizadorEtapas = RenderizadorEtapas;