// ==================== PERSISTÊNCIA NO LOCALSTORAGE ====================

function salvarChamados() {
    // Remover referências a File (não serializável) antes de salvar
    const chamadosSerializaveis = chamados.map(c => {
        const copia = { ...c };
        if (copia.foto && copia.foto instanceof File) delete copia.foto;
        if (copia.documento && copia.documento instanceof File) delete copia.documento;
        return copia;
    });
    localStorage.setItem('chamados', JSON.stringify(chamadosSerializaveis));
    localStorage.setItem('chamadoCounter', String(chamadoCounter));
}

function carregarChamados() {
    const dados = localStorage.getItem('chamados');
    const counter = localStorage.getItem('chamadoCounter');

    if (dados) {
        const parsed = JSON.parse(dados);
        // Converter strings de data de volta para objetos Date
        chamados = parsed.map(c => ({
            ...c,
            dataAbertura: new Date(c.dataAbertura),
            historico: (c.historico || []).map(h => ({
                ...h,
                dataHora: new Date(h.dataHora)
            }))
        }));
    }

    if (counter) {
        chamadoCounter = parseInt(counter, 10);
    }
}

// ==================== BANCO DE DADOS ====================
let chamados = [];
let chamadoCounter = 1;
let currentTicketId = null;

// Carregar dados persistidos ao iniciar
carregarChamados();

// Usuário logado — lido do sistema de autenticação
function getUsuarioLogado() {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) return { nome: 'Usuário', usuario: 'usuario' };
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const user = usuarios.find(u => u.usuario === currentUser);
    if (user) return { nome: user.nomeCompleto || user.usuario, usuario: user.usuario };
    return { nome: currentUser, usuario: currentUser };
}

// Aguardar o DOM estar completamente carregado
document.addEventListener('DOMContentLoaded', function() {
    
    // ==================== AUTOCOMPLETE DE SOLICITANTE ====================
    function inicializarSolicitante() {
        const input    = document.getElementById('solicitanteInput');
        const dropdown = document.getElementById('solicitanteDropdown');
        const hidden   = document.getElementById('solicitanteUsuario');
        if (!input) return;

        // Pré-preencher com o usuário logado
        const me = getUsuarioLogado();
        input.value  = me.nome;
        hidden.value = me.usuario;

        input.addEventListener('input', () => {
            const termo = input.value.toLowerCase().trim();
            dropdown.innerHTML = '';

            if (!termo) {
                dropdown.classList.add('hidden');
                hidden.value = '';
                return;
            }

            const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
            const filtrados = usuarios.filter(u =>
                u.nomeCompleto.toLowerCase().includes(termo) ||
                u.usuario.toLowerCase().includes(termo)
            ).slice(0, 6);

            if (filtrados.length === 0) {
                dropdown.classList.add('hidden');
                return;
            }

            filtrados.forEach(u => {
                const item = document.createElement('div');
                item.className = 'solicitante-item';
                item.innerHTML = `<strong>${u.nomeCompleto}</strong><span>${u.usuario}</span>`;
                item.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    input.value  = u.nomeCompleto;
                    hidden.value = u.usuario;
                    dropdown.classList.add('hidden');
                });
                dropdown.appendChild(item);
            });

            dropdown.classList.remove('hidden');
        });

        input.addEventListener('blur', () => {
            setTimeout(() => dropdown.classList.add('hidden'), 150);
        });

        input.addEventListener('focus', () => {
            if (input.value.trim()) input.dispatchEvent(new Event('input'));
        });
    }

    // Elementos do DOM
    const btnNovoChamado = document.getElementById('btnNovoChamado');
    const btnVoltar = document.getElementById('btnVoltar');
    const btnCancelar = document.getElementById('btnCancelar');
    const newTicketScreen = document.getElementById('newTicketScreen');
    const newTicketForm = document.getElementById('newTicketForm');

    // Elementos da sidebar mobile
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    // Select de tipo de chamado
    const ticketTypeSelect = document.getElementById('ticketType');

    // Campos de cada tipo de chamado
    const manutencaoFields = document.getElementById('manutencaoFields');
    const pedidoAnualFields = document.getElementById('pedidoAnualFields');
    const pedidoAvulsoFields = document.getElementById('pedidoAvulsoFields');

    // Campos específicos de manutenção
    const localSelect = document.getElementById('local');
    const localOutroGroup = document.getElementById('localOutroGroup');
    const checkOutroTipo = document.getElementById('checkOutroTipo');
    const tipoManutencaoOutroGroup = document.getElementById('tipoManutencaoOutroGroup');

    // Uploads de arquivos
    const fotoUpload = document.getElementById('fotoUpload');
    const fileName = document.getElementById('fileName');
    const documentoPedidoAnual = document.getElementById('documentoPedidoAnual');
    const fileNameAnual = document.getElementById('fileNameAnual');
    const documentoPedidoAvulso = document.getElementById('documentoPedidoAvulso');
    const fileNameAvulso = document.getElementById('fileNameAvulso');

    // Navegação
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page-content');

    // Tela de detalhes
    const ticketDetailsScreen = document.getElementById('ticketDetailsScreen');
    const btnVoltarDetalhes = document.getElementById('btnVoltarDetalhes');
    const addStepForm = document.getElementById('addStepForm');

    // ==================== NAVEGAÇÃO ENTRE PÁGINAS ====================
    navItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            // Remover active de todos
            navItems.forEach(nav => nav.classList.remove('active'));
            pages.forEach(page => page.classList.remove('active'));
            
            // Adicionar active ao clicado
            item.classList.add('active');
            pages[index].classList.add('active');

            // Carregar chamados da página
            if (index === 1) renderTickets('entrada');
            if (index === 2) renderTickets('log');
            if (index === 3) renderTickets('saida');

            // Fechar sidebar no mobile
            if (window.innerWidth <= 768) {
                closeSidebar();
            }
        });
    });

    // ==================== SIDEBAR MOBILE ====================
    function openSidebar() {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            if (sidebar.classList.contains('open')) {
                closeSidebar();
            } else {
                openSidebar();
            }
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeSidebar);
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            closeSidebar();
        }
    });

    // ==================== NOVO CHAMADO ====================
    if (btnNovoChamado) {
        btnNovoChamado.addEventListener('click', () => {
            newTicketScreen.classList.add('active');
            if (window.innerWidth <= 768) {
                closeSidebar();
            }
            setTimeout(() => {
                newTicketScreen.scrollTop = 0;
                inicializarSolicitante();
            }, 100);
        });
    }

    function closeTicketScreen() {
        newTicketScreen.classList.remove('active');
        newTicketForm.reset();
        hideAllTicketFields();
        localOutroGroup.classList.add('hidden');
        tipoManutencaoOutroGroup.classList.add('hidden');
        fileName.textContent = 'Nenhum arquivo selecionado';
        fileNameAnual.textContent = 'Nenhum arquivo selecionado';
        fileNameAvulso.textContent = 'Nenhum arquivo selecionado';
        // Limpar campo solicitante
        const solInput  = document.getElementById('solicitanteInput');
        const solHidden = document.getElementById('solicitanteUsuario');
        const solDrop   = document.getElementById('solicitanteDropdown');
        if (solInput)  solInput.value  = '';
        if (solHidden) solHidden.value = '';
        if (solDrop)   solDrop.classList.add('hidden');
    }

    function hideAllTicketFields() {
        manutencaoFields.classList.add('hidden');
        pedidoAnualFields.classList.add('hidden');
        pedidoAvulsoFields.classList.add('hidden');
    }

    if (btnVoltar) {
        btnVoltar.addEventListener('click', closeTicketScreen);
    }
    
    if (btnCancelar) {
        btnCancelar.addEventListener('click', closeTicketScreen);
    }

    if (ticketTypeSelect) {
        ticketTypeSelect.addEventListener('change', (e) => {
            const selectedValue = e.target.value;
            hideAllTicketFields();
            
            if (selectedValue === 'manutencao') {
                manutencaoFields.classList.remove('hidden');
            } else if (selectedValue === 'pedido_anual') {
                pedidoAnualFields.classList.remove('hidden');
            } else if (selectedValue === 'pedido_avulso') {
                pedidoAvulsoFields.classList.remove('hidden');
            }
        });
    }

    // Lógica dos checkboxes de tipo de manutenção
    const tipoManutencaoCheckboxes = document.querySelectorAll('input[name="tipoManutencao"]');
    tipoManutencaoCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            if (checkOutroTipo && checkOutroTipo.checked) {
                tipoManutencaoOutroGroup.classList.remove('hidden');
            } else {
                tipoManutencaoOutroGroup.classList.add('hidden');
            }
        });
    });

    if (localSelect) {
        localSelect.addEventListener('change', (e) => {
            if (e.target.value === 'OUTRO') {
                localOutroGroup.classList.remove('hidden');
            } else {
                localOutroGroup.classList.add('hidden');
            }
        });
    }

    // Atualizar nome do arquivo selecionado
    if (fotoUpload) {
        fotoUpload.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                fileName.textContent = e.target.files[0].name;
            } else {
                fileName.textContent = 'Nenhum arquivo selecionado';
            }
        });
    }

    if (documentoPedidoAnual) {
        documentoPedidoAnual.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                fileNameAnual.textContent = e.target.files[0].name;
            } else {
                fileNameAnual.textContent = 'Nenhum arquivo selecionado';
            }
        });
    }

    if (documentoPedidoAvulso) {
        documentoPedidoAvulso.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                fileNameAvulso.textContent = e.target.files[0].name;
            } else {
                fileNameAvulso.textContent = 'Nenhum arquivo selecionado';
            }
        });
    }

    // ==================== SUBMETER FORMULÁRIO ====================
    if (newTicketForm) {
        newTicketForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const selectedType = ticketTypeSelect.value;
            
            if (!selectedType) {
                alert('Por favor, selecione o tipo de chamado');
                return;
            }
            
            let titulo = '';
            const usuarioLogado = getUsuarioLogado();

            // Solicitante: pode ser diferente de quem está logado
            const solicitanteInputEl  = document.getElementById('solicitanteInput');
            const solicitanteUsuarioEl = document.getElementById('solicitanteUsuario');
            const solicitanteNome     = solicitanteInputEl  ? solicitanteInputEl.value.trim()  : usuarioLogado.nome;
            const solicitanteUsuario  = solicitanteUsuarioEl ? solicitanteUsuarioEl.value.trim() : usuarioLogado.usuario;

            if (!solicitanteNome) {
                alert('Por favor, informe o solicitante do chamado.');
                return;
            }

            let dadosChamado = { 
                tipo: selectedType,
                numero: chamadoCounter++,
                abertoPor: usuarioLogado.nome,
                abertoPorUsuario: usuarioLogado.usuario,
                solicitante: solicitanteNome,
                solicitanteUsuario: solicitanteUsuario || usuarioLogado.usuario,
                dataAbertura: new Date(),
                etapaAtual: 'Aguardando atendimento',
                responsavelAtual: 'Equipe de Manutenção',
                responsavelUsuario: '',
                sla: 'No prazo',
                historico: []
            };
            
            if (selectedType === 'manutencao') {
                const unidade = document.getElementById('unidade').value;
                const local = localSelect.value;
                const tiposManutencao = Array.from(document.querySelectorAll('input[name="tipoManutencao"]:checked'))
                    .map(checkbox => checkbox.value);
                titulo = document.getElementById('tituloManutencao').value.trim();
                const observacao = document.getElementById('observacaoManutencao').value.trim();
                
                if (!unidade || !local || tiposManutencao.length === 0 || !titulo || !observacao) {
                    alert('Por favor, preencha todos os campos obrigatórios de Manutenção');
                    return;
                }
                
                if (local === 'OUTRO') {
                    const localOutro = document.getElementById('localOutro').value.trim();
                    if (!localOutro) {
                        alert('Por favor, especifique o local em Manutenção');
                        return;
                    }
                }
                
                if (tiposManutencao.includes('OUTRO')) {
                    const tipoManutencaoOutro = document.getElementById('tipoManutencaoOutro').value.trim();
                    if (!tipoManutencaoOutro) {
                        alert('Por favor, especifique o tipo de manutenção');
                        return;
                    }
                }
                
                const tiposProcessados = tiposManutencao.map(tipo => {
                    if (tipo === 'OUTRO') {
                        return document.getElementById('tipoManutencaoOutro').value;
                    }
                    return tipo;
                });
                
                dadosChamado = {
                    ...dadosChamado,
                    titulo: titulo,
                    unidade: unidade,
                    local: local === 'OUTRO' ? document.getElementById('localOutro').value : local,
                    tiposManutencao: tiposProcessados,
                    observacao: observacao,
                    foto: fotoUpload.files[0] || null
                };
            } 
            else if (selectedType === 'pedido_anual') {
                const descricao = document.getElementById('descricaoPedidoAnual').value.trim();
                const quantidade = document.getElementById('quantidadePedidoAnual').value;
                const justificativa = document.getElementById('justificativaPedidoAnual').value.trim();
                
                if (!descricao || !quantidade || !justificativa) {
                    alert('Por favor, preencha todos os campos obrigatórios de Pedido Anual');
                    return;
                }
                
                titulo = `Pedido Anual: ${descricao}`;
                
                dadosChamado = {
                    ...dadosChamado,
                    titulo: titulo,
                    descricao: descricao,
                    quantidade: quantidade,
                    justificativa: justificativa,
                    documento: documentoPedidoAnual.files[0] || null
                };
            } 
            else if (selectedType === 'pedido_avulso') {
                const item = document.getElementById('itemPedidoAvulso').value.trim();
                const quantidade = document.getElementById('quantidadePedidoAvulso').value;
                const urgencia = document.getElementById('urgenciaPedidoAvulso').value;
                const motivo = document.getElementById('motivoPedidoAvulso').value.trim();
                
                if (!item || !quantidade || !urgencia || !motivo) {
                    alert('Por favor, preencha todos os campos obrigatórios de Pedido Avulso');
                    return;
                }
                
                titulo = `Pedido Avulso: ${item}`;
                
                dadosChamado = {
                    ...dadosChamado,
                    titulo: titulo,
                    item: item,
                    quantidade: quantidade,
                    urgencia: urgencia,
                    motivo: motivo,
                    documento: documentoPedidoAvulso.files[0] || null
                };
            }

            // ==================== CRIAR CHAMADO NO SISTEMA NOVO ====================
            // Obter usuário completo
            const currentUser = localStorage.getItem('currentUser');
            const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
            const usuarioCompleto = usuarios.find(u => u.usuario === currentUser);
            
            // Criar objeto do solicitante
            const solicitanteObj = {
                usuario: solicitanteUsuario || usuarioLogado.usuario,
                nomeCompleto: solicitanteNome
            };
            
            // Criar chamado usando o sistema novo (com fluxo de etapas)
            if (window.gerenciadorChamados && usuarioCompleto) {
                const novoChamado = window.gerenciadorChamados.criarChamado(
                    titulo,
                    dadosChamado.observacao || 'Chamado aberto',
                    dadosChamado.unidade || 'Não especificada',
                    solicitanteObj
                );
                
                console.log('Chamado criado (sistema novo):', novoChamado);
                alert('Chamado #' + String(novoChamado.id).padStart(5, '0') + ' criado com sucesso!');
            } else {
                // FALLBACK: Sistema antigo (caso o novo não esteja disponível)
                // Adicionar etapa inicial ao histórico
                dadosChamado.historico.push({
                    etapa: 'Chamado Criado',
                    responsavel: dadosChamado.abertoPor,
                    observacao: 'Chamado aberto e aguardando atendimento',
                    dataHora: new Date()
                });
                
                // Adicionar chamado ao banco de dados antigo
                chamados.push(dadosChamado);
                salvarChamados();
                
                console.log('Chamado criado (sistema antigo):', dadosChamado);
                alert('Chamado #' + String(dadosChamado.numero).padStart(5, '0') + ' criado com sucesso!');
            }
            
            closeTicketScreen();
            
            // Atualizar visualização
            renderTickets('log');
            renderTickets('entrada');
        });
    }

    // ==================== RENDERIZAR CARDS DE CHAMADOS ====================
    function renderTickets(tipo) {
        let gridId = '';
        if (tipo === 'entrada') gridId = 'ticketsEntradaGrid';
        else if (tipo === 'log')    gridId = 'ticketsLogGrid';
        else if (tipo === 'saida')  gridId = 'ticketsSaidaGrid';

        const grid = document.getElementById(gridId);
        if (!grid) return;

        grid.innerHTML = '';

        const usuario = getUsuarioLogado();
        const perfil  = (() => {
            const currentUser = localStorage.getItem('currentUser');
            const usuarios    = JSON.parse(localStorage.getItem('usuarios') || '[]');
            const u = usuarios.find(u => u.usuario === currentUser);
            return u ? u.perfil : 'SOLICITANTE';
        })();

        // Obter usuário completo para o novo sistema
        const currentUser = localStorage.getItem('currentUser');
        const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
        const usuarioCompleto = usuarios.find(u => u.usuario === currentUser);

        const isPrivilegiado = ['ADMIN','TECNICO','ADMINISTRATIVO'].includes(perfil);

        // USAR O SISTEMA NOVO DE CHAMADOS COM FLUXO
        let lista = [];
        
        if (window.gerenciadorChamados && usuarioCompleto) {
            const chamadosFluxo = window.gerenciadorChamados.getChamadosDoUsuario(usuarioCompleto);
            
            if (tipo === 'log') {
                // Log: todos os chamados do usuário
                lista = chamadosFluxo;
            } else if (tipo === 'entrada') {
                // Entrada: chamados com etapas em andamento para o perfil do usuário
                lista = chamadosFluxo.filter(chamado => {
                    return chamado.etapas.some(etapa => {
                        if (etapa.status === 'EM_ANDAMENTO') {
                            const categoriaMap = {
                                'SOLICITANTE': 'SOLICITANTE',
                                'ADMINISTRATIVO': 'ADMINISTRATIVO',
                                'TECNICO': 'TECNICO',
                                'COMPRADOR': 'COMPRADOR',
                                'GESTOR': 'ADMIN'
                            };
                            return categoriaMap[etapa.categoria] === perfil;
                        }
                        // Verificar subetapas
                        if (etapa.subetapas && etapa.subetapas.length > 0) {
                            return etapa.subetapas.some(sub => {
                                if (sub.status === 'EM_ANDAMENTO') {
                                    const categoriaMap = {
                                        'SOLICITANTE': 'SOLICITANTE',
                                        'ADMINISTRATIVO': 'ADMINISTRATIVO',
                                        'TECNICO': 'TECNICO',
                                        'COMPRADOR': 'COMPRADOR',
                                        'GESTOR': 'ADMIN'
                                    };
                                    return categoriaMap[sub.categoria] === perfil;
                                }
                                return false;
                            });
                        }
                        return false;
                    });
                });
            } else if (tipo === 'saida') {
                // Saída: chamados finalizados
                lista = chamadosFluxo.filter(c => c.status === 'FINALIZADO');
            }
        } else {
            // FALLBACK: Sistema antigo
            lista = chamados.filter(c => {
                if (tipo === 'log') {
                    if (isPrivilegiado) return true;
                    return c.solicitanteUsuario === usuario.usuario
                        || c.abertoPorUsuario   === usuario.usuario;
                }
                if (tipo === 'entrada') {
                    if (isPrivilegiado) return true;
                    return c.responsavelUsuario === usuario.usuario;
                }
                if (tipo === 'saida') {
                    if (isPrivilegiado) return true;
                    return (c.historico || []).some(h => h.responsavelUsuario === usuario.usuario);
                }
                return false;
            });
        }

        if (lista.length === 0) {
            grid.innerHTML = '<p class="no-tickets">Nenhum chamado encontrado</p>';
            return;
        }

        lista.forEach(chamado => {
            const card = createTicketCard(chamado);
            grid.appendChild(card);
        });
    }

    function createTicketCard(chamado) {
        const card = document.createElement('div');
        card.className = 'ticket-card';
        
        // Detectar se é sistema novo ou antigo
        const isNovoSistema = chamado.etapas !== undefined;
        
        if (isNovoSistema) {
            // SISTEMA NOVO (com fluxo de etapas)
            card.dataset.ticketId = chamado.id;
            
            const dataFormatada = formatarData(chamado.dataCriacao);
            const horaFormatada = formatarHora(chamado.dataCriacao);
            const numeroFormatado = String(chamado.id).padStart(5, '0');
            
            // Encontrar etapa atual (primeira em andamento)
            const etapaAtual = chamado.etapas.find(e => e.status === 'EM_ANDAMENTO') || chamado.etapas[chamado.etapas.length - 1];
            
            const statusLabel = chamado.status === 'FINALIZADO' ? 'Finalizado' : 'Em Andamento';
            const statusClass = chamado.status === 'FINALIZADO' ? 'status-finalizado' : 'status-em-andamento';
            
            card.innerHTML = `
                <div class="ticket-card-header">
                    <span class="ticket-type-badge tipo-manutencao">Manutenção</span>
                    <span class="ticket-card-number">#${numeroFormatado}</span>
                </div>
                <h3 class="ticket-card-title">${chamado.titulo}</h3>
                <div class="ticket-card-info">
                    <div class="info-item">
                        <svg class="info-icon" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>${dataFormatada} às ${horaFormatada}</span>
                    </div>
                    <div class="info-item">
                        <svg class="info-icon" viewBox="0 0 24 24">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        <span>${chamado.solicitante.nomeCompleto || chamado.solicitante.usuario}</span>
                    </div>
                </div>
                <div class="ticket-card-footer">
                    <span class="ticket-status ${statusClass}">${statusLabel}</span>
                    ${etapaAtual ? `<span class="ticket-etapa">Etapa: ${etapaAtual.titulo}</span>` : ''}
                </div>
            `;
            
        } else {
            // SISTEMA ANTIGO (compatibilidade)
            card.dataset.ticketId = chamado.numero;
            
            const tipoLabel = {
                'manutencao': 'Manutenção',
                'pedido_anual': 'Pedido Anual',
                'pedido_avulso': 'Pedido Avulso'
            }[chamado.tipo] || chamado.tipo;
            
            const dataFormatada = formatarData(chamado.dataAbertura);
            const horaFormatada = formatarHora(chamado.dataAbertura);
            const numeroFormatado = String(chamado.numero).padStart(5, '0');
            
            card.innerHTML = `
                <div class="ticket-card-header">
                    <span class="ticket-type-badge tipo-${chamado.tipo}">${tipoLabel}</span>
                    <span class="ticket-card-number">#${numeroFormatado}</span>
                </div>
                <h3 class="ticket-card-title">${chamado.titulo}</h3>
                <div class="ticket-card-info">
                    <div class="info-item">
                    <svg viewBox="0 0 24 24" class="info-icon">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    <span>Solicitante: <strong>${chamado.solicitante || chamado.abertoPor}</strong></span>
                </div>
                <div class="info-item">
                    <svg viewBox="0 0 24 24" class="info-icon">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>${dataFormatada} às ${horaFormatada}</span>
                </div>
            </div>
            <div class="ticket-card-footer">
                <div class="footer-item">
                    <span class="footer-label">Etapa atual:</span>
                    <span class="footer-value">${chamado.etapaAtual}</span>
                </div>
                <div class="footer-item">
                    <span class="footer-label">Responsável:</span>
                    <span class="footer-value">${chamado.responsavelAtual}</span>
                </div>
                <div class="footer-item">
                    <span class="footer-label">SLA:</span>
                    <span class="footer-value sla-${chamado.sla.toLowerCase().replace(' ', '-')}">${chamado.sla}</span>
                </div>
            </div>
        `;
        }
        
        card.addEventListener('click', () => {
            if (isNovoSistema) {
                openTicketDetailsNovo(chamado.id);
            } else {
                openTicketDetails(chamado.numero);
            }
        });
        
        return card;
    }

    // ==================== TELA DE DETALHES DO CHAMADO ====================
    
    // NOVO SISTEMA: Abrir detalhes com fluxo de etapas
    function openTicketDetailsNovo(chamadoId) {
        const chamado = window.gerenciadorChamados.getChamado(chamadoId);
        if (!chamado) return;
        
        currentTicketId = chamadoId;
        
        // Obter usuário logado
        const currentUser = localStorage.getItem('currentUser');
        const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
        const usuario = usuarios.find(u => u.usuario === currentUser);
        
        if (!usuario) return;
        
        // *** CRÍTICO: expor globalmente para toggleEtapa / toggleSubetapa ***
        window.chamadoAtual = chamado;

        // Preencher informações do header
        const titleEl = document.getElementById('detailsTicketTitle');
        const numberEl = document.getElementById('detailsTicketNumber');
        const typeEl = document.getElementById('detailsTicketType');
        const statusEl = document.getElementById('detailsTicketStatus');
        const dateEl = document.getElementById('detailsTicketDate');
        const requesterEl = document.getElementById('detailsTicketRequester');

        if (titleEl) titleEl.textContent = chamado.titulo;
        if (numberEl) numberEl.textContent = '#' + String(chamado.id).padStart(5, '0');
        if (typeEl) typeEl.textContent = 'Manutenção';
        if (statusEl) {
            statusEl.textContent = chamado.status === 'FINALIZADO' ? 'Finalizado' : 'Em Andamento';
            statusEl.className = 'status-badge ' + 
                (chamado.status === 'FINALIZADO' ? 'status-finalizado' : 'status-em-andamento');
        }
        if (dateEl) dateEl.textContent = formatarData(chamado.dataCriacao) + ' às ' + formatarHora(chamado.dataCriacao);
        if (requesterEl) requesterEl.textContent = chamado.solicitante.nomeCompleto || chamado.solicitante.usuario;
        
        // Renderizar etapas e expor o renderizador globalmente
        const renderizador = new window.RenderizadorEtapas('etapas-render-container', chamado, usuario);
        window.renderizadorAtual = renderizador;
        renderizador.render();
        
        // Trocar telas — ocultar main, mostrar detalhes
        const mainScreen = document.getElementById('mainScreen');
        const detailsScreen = document.getElementById('ticketDetailsScreen');
        if (mainScreen) mainScreen.style.display = 'none';
        if (detailsScreen) detailsScreen.style.display = 'block';
    }
    
    // SISTEMA ANTIGO
    function openTicketDetails(ticketNumber) {
        const chamado = chamados.find(c => c.numero === ticketNumber);
        if (!chamado) return;
        
        currentTicketId = ticketNumber;
        
        // Preencher informações
        document.getElementById('detailsTicketTitle').textContent = chamado.titulo;
        document.getElementById('detailsTicketNumber').textContent = '#' + String(chamado.numero).padStart(5, '0');
        
        const tipoLabel = {
            'manutencao': 'Manutenção',
            'pedido_anual': 'Pedido Anual',
            'pedido_avulso': 'Pedido Avulso'
        }[chamado.tipo] || chamado.tipo;
        
        document.getElementById('detailsTipo').textContent = tipoLabel;
        document.getElementById('detailsSLA').textContent = chamado.sla;
        document.getElementById('detailsAbertoPor').textContent = chamado.solicitante || chamado.abertoPor;
        document.getElementById('detailsDataAbertura').textContent = formatarDataHora(chamado.dataAbertura);
        document.getElementById('detailsEtapaAtual').textContent = chamado.etapaAtual;
        document.getElementById('detailsResponsavelAtual').textContent = chamado.responsavelAtual;
        
        // Renderizar histórico
        renderHistory(chamado.historico);
        
        // Mostrar tela de detalhes
        const mainScreen = document.getElementById('mainScreen');
        const detailsScreen = document.getElementById('ticketDetailsScreen');
        if (mainScreen) mainScreen.style.display = 'none';
        if (detailsScreen) detailsScreen.style.display = 'block';
    }

    function renderHistory(historico) {
        const historyContainer = document.getElementById('historyMessages');
        historyContainer.innerHTML = '';
        
        if (historico.length === 0) {
            historyContainer.innerHTML = '<p class="no-history">Nenhum atendimento registrado ainda</p>';
            return;
        }
        
        historico.forEach((step, index) => {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'history-message';
            
            const dataHoraFormatada = formatarDataHora(step.dataHora);
            
            messageDiv.innerHTML = `
                <div class="message-header">
                    <div class="message-etapa">${step.etapa}</div>
                    <div class="message-time">${dataHoraFormatada}</div>
                </div>
                <div class="message-responsavel">
                    <svg viewBox="0 0 24 24" class="message-icon">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    ${step.responsavel}
                </div>
                <div class="message-observacao">${step.observacao}</div>
            `;
            
            historyContainer.appendChild(messageDiv);
        });
    }

    if (btnVoltarDetalhes) {
        btnVoltarDetalhes.addEventListener('click', () => {
            const mainScreen = document.getElementById('mainScreen');
            const detailsScreen = document.getElementById('ticketDetailsScreen');
            if (detailsScreen) detailsScreen.style.display = 'none';
            if (mainScreen) mainScreen.style.display = '';
            currentTicketId = null;
            window.chamadoAtual = null;
            window.renderizadorAtual = null;
        });
    }

    // ==================== ADICIONAR NOVA ETAPA ====================
    if (addStepForm) {
        addStepForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!currentTicketId) return;
            
            const stepNome = document.getElementById('stepNome').value.trim();
            const stepResponsavel = document.getElementById('stepResponsavel').value.trim();
            const stepObservacao = document.getElementById('stepObservacao').value.trim();
            
            if (!stepNome || !stepResponsavel || !stepObservacao) {
                alert('Por favor, preencha todos os campos');
                return;
            }
            
            const chamado = chamados.find(c => c.numero === currentTicketId);
            if (!chamado) return;
            
            // Adicionar nova etapa ao histórico
            chamado.historico.push({
                etapa: stepNome,
                responsavel: stepResponsavel,
                observacao: stepObservacao,
                dataHora: new Date()
            });
            
            // Atualizar etapa atual
            chamado.etapaAtual = stepNome;
            chamado.responsavelAtual = stepResponsavel;
            
            // Persistir no localStorage
            salvarChamados();
            
            // Limpar formulário
            addStepForm.reset();
            
            // Atualizar histórico
            renderHistory(chamado.historico);
            
            // Atualizar info no topo
            document.getElementById('detailsEtapaAtual').textContent = chamado.etapaAtual;
            document.getElementById('detailsResponsavelAtual').textContent = chamado.responsavelAtual;
            
            alert('Atendimento adicionado com sucesso!');
        });
    }

    // ==================== FUNÇÕES AUXILIARES ====================
    function formatarData(data) {
        const d = new Date(data);
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        return `${dia}/${mes}/${ano}`;
    }

    function formatarHora(data) {
        const d = new Date(data);
        const hora = String(d.getHours()).padStart(2, '0');
        const minuto = String(d.getMinutes()).padStart(2, '0');
        return `${hora}:${minuto}`;
    }

    function formatarDataHora(data) {
        return formatarData(data) + ' às ' + formatarHora(data);
    }

    // ==================== ACESSIBILIDADE ====================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (sidebar.classList.contains('open')) {
                closeSidebar();
            }
            if (newTicketScreen.classList.contains('active')) {
                closeTicketScreen();
            }
            const detailsScreen = document.getElementById('ticketDetailsScreen');
            const mainScreen = document.getElementById('mainScreen');
            if (detailsScreen && detailsScreen.style.display === 'block') {
                detailsScreen.style.display = 'none';
                if (mainScreen) mainScreen.style.display = '';
                currentTicketId = null;
                window.chamadoAtual = null;
                window.renderizadorAtual = null;
            }
        }
    });

    // Renderizar chamados salvos ao iniciar
    renderTickets('entrada');
    renderTickets('log');
    renderTickets('saida');

    console.log('Sistema de chamados inicializado com sucesso! Chamados carregados:', chamados.length);
});