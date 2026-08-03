// ==================== SISTEMA DE FLUXO DE CHAMADOS ==================== //

// Estrutura de dados do chamado
class Chamado {
    constructor(id, titulo, observacao, unidade, solicitante) {
        this.id = id;
        this.titulo = titulo;
        this.dataCriacao = new Date();
        this.status = 'EM_ANDAMENTO'; // EM_ANDAMENTO, FINALIZADO
        this.solicitante = solicitante;
        this.etapas = [];
        
        // Criar etapa 1 automaticamente
        this.criarEtapa1(observacao, unidade, solicitante);
    }
    
    criarEtapa1(observacao, unidade, solicitante) {
        const etapa1 = {
            numero: 1,
            titulo: 'Abertura da Solicitação',
            categoria: 'SOLICITANTE',
            status: 'CONCLUIDA',
            expandida: false,
            dados: {
                observacao: observacao,
                unidade: unidade
            },
            conclusao: {
                usuario: solicitante.nomeCompleto,
                dataHora: new Date()
            }
        };
        this.etapas.push(etapa1);
        
        // Criar etapa 2 expandida
        this.criarEtapa2();
    }
    
    criarEtapa2() {
        const etapa2 = {
            numero: 2,
            titulo: 'Agendamento da Avaliação Física',
            categoria: 'ADMINISTRATIVO',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null
        };
        this.etapas.push(etapa2);
    }
    
    concluirEtapa2(observacao, dataAgendamento, nomeTecnico, usuario) {
        const etapa = this.etapas.find(e => e.numero === 2);
        if (etapa) {
            etapa.dados.observacao = observacao;
            etapa.dados.dataAgendamento = dataAgendamento;
            etapa.dados.nomeTecnico = nomeTecnico;
            etapa.status = 'CONCLUIDA';
            etapa.expandida = false;
            etapa.conclusao = {
                usuario: usuario.nomeCompleto,
                dataHora: new Date()
            };
            this.criarEtapa3();
        }
    }
    
    criarEtapa3() {
        const etapa3 = {
            numero: 3,
            titulo: 'Descrição do Serviço',
            categoria: 'TECNICO',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null
        };
        this.etapas.push(etapa3);
    }
    
    concluirEtapa3(descricaoTecnica, usuario) {
        const etapa = this.etapas.find(e => e.numero === 3);
        if (etapa) {
            etapa.dados.descricaoTecnica = descricaoTecnica;
            etapa.status = 'CONCLUIDA';
            etapa.expandida = false;
            etapa.conclusao = {
                usuario: usuario.nomeCompleto,
                dataHora: new Date()
            };
            this.criarEtapa4();
        }
    }
    
    criarEtapa4() {
        const etapa4 = {
            numero: 4,
            titulo: 'Verificação de Estoque',
            categoria: 'TECNICO',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null
        };
        this.etapas.push(etapa4);
    }
    
    concluirEtapa4(possuiEstoque, usuario) {
        const etapa = this.etapas.find(e => e.numero === 4);
        if (etapa) {
            etapa.dados.possuiEstoque = possuiEstoque;
            etapa.status = 'CONCLUIDA';
            etapa.expandida = false;
            etapa.conclusao = {
                usuario: usuario.nomeCompleto,
                dataHora: new Date()
            };
            
            if (possuiEstoque === 'SIM') {
                // Pular etapa 5, ir direto para etapa 7
                this.criarEtapa7();
            } else {
                // Criar etapa 5 (processo de compra)
                this.criarEtapa5();
            }
        }
    }
    
    criarEtapa5() {
        const etapa5 = {
            numero: 5,
            titulo: 'Processo de Compra',
            categoria: 'COMPRADOR',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null,
            subetapas: []
        };
        this.etapas.push(etapa5);
        this.criarSubetapa51();
    }
    
    criarSubetapa51() {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const subetapa = {
                numero: 5.1,
                titulo: 'Cotação',
                categoria: 'COMPRADOR',
                status: 'EM_ANDAMENTO',
                expandida: true,
                dados: {},
                conclusao: null
            };
            etapa5.subetapas.push(subetapa);
        }
    }
    
    concluirSubetapa51(dataPrevista, fornecedores, observacao, usuario) {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const sub = etapa5.subetapas.find(s => s.numero === 5.1);
            if (sub) {
                sub.dados = { dataPrevista, fornecedores, observacao };
                sub.status = 'CONCLUIDA';
                sub.expandida = false;
                sub.conclusao = {
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                };
                this.criarSubetapa52();
            }
        }
    }
    
    criarSubetapa52() {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const subetapa = {
                numero: 5.2,
                titulo: 'Envio do Orçamento',
                categoria: 'COMPRADOR',
                status: 'EM_ANDAMENTO',
                expandida: true,
                dados: {
                    produtos: [
                        { produto: '', quantidade: '', valor: '' },
                        { produto: '', quantidade: '', valor: '' },
                        { produto: '', quantidade: '', valor: '' }
                    ]
                },
                conclusao: null
            };
            etapa5.subetapas.push(subetapa);
        }
    }
    
    concluirSubetapa52(produtos, observacao, anexos, usuario) {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const sub = etapa5.subetapas.find(s => s.numero === 5.2);
            if (sub) {
                sub.dados = { produtos, observacao, anexos };
                sub.status = 'CONCLUIDA';
                sub.expandida = false;
                sub.conclusao = {
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                };
                this.criarSubetapa53();
            }
        }
    }
    
    criarSubetapa53() {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const subetapa = {
                numero: 5.3,
                titulo: 'Aprovação do Orçamento',
                categoria: 'GESTOR',
                status: 'EM_ANDAMENTO',
                expandida: true,
                dados: {},
                conclusao: null,
                historicoReprovacoes: []
            };
            etapa5.subetapas.push(subetapa);
        }
    }
    
    aprovarOrcamento(usuario) {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const sub = etapa5.subetapas.find(s => s.numero === 5.3);
            if (sub) {
                sub.dados.decisao = 'APROVADO';
                sub.status = 'CONCLUIDA';
                sub.expandida = false;
                sub.conclusao = {
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                };
                this.criarSubetapa54();
            }
        }
    }
    
    reprovarOrcamento(motivo, usuario) {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const sub = etapa5.subetapas.find(s => s.numero === 5.3);
            if (sub) {
                // Adicionar ao histórico de reprovações
                sub.historicoReprovacoes.push({
                    motivo: motivo,
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                });
                
                // Recriar subetapas desde 5.1
                etapa5.subetapas = etapa5.subetapas.filter(s => s.numero < 5.1);
                this.criarSubetapa51();
            }
        }
    }
    
    criarSubetapa54() {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const subetapa = {
                numero: 5.4,
                titulo: 'Programar Entrega',
                categoria: 'COMPRADOR',
                status: 'EM_ANDAMENTO',
                expandida: true,
                dados: {},
                conclusao: null
            };
            etapa5.subetapas.push(subetapa);
        }
    }
    
    concluirSubetapa54(dataProgramada, observacao, usuario) {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const sub = etapa5.subetapas.find(s => s.numero === 5.4);
            if (sub) {
                sub.dados = { dataProgramada, observacao };
                sub.status = 'CONCLUIDA';
                sub.expandida = false;
                sub.conclusao = {
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                };
                this.criarSubetapa6();
            }
        }
    }
    
    criarSubetapa6() {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const subetapa = {
                numero: 6,
                titulo: 'Recebimento das Mercadorias',
                categoria: 'TECNICO',
                status: 'EM_ANDAMENTO',
                expandida: true,
                dados: {},
                conclusao: null
            };
            etapa5.subetapas.push(subetapa);
        }
    }
    
    concluirSubetapa6(dataRecebimento, numeroNF, anexoNF, fotos, observacao, usuario) {
        const etapa5 = this.etapas.find(e => e.numero === 5);
        if (etapa5) {
            const sub = etapa5.subetapas.find(s => s.numero === 6);
            if (sub) {
                sub.dados = { dataRecebimento, numeroNF, anexoNF, fotos, observacao };
                sub.status = 'CONCLUIDA';
                sub.expandida = false;
                sub.conclusao = {
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                };
                
                // Marcar etapa 5 como concluída
                etapa5.status = 'CONCLUIDA';
                etapa5.expandida = false;
                etapa5.conclusao = {
                    usuario: usuario.nomeCompleto,
                    dataHora: new Date()
                };
                
                // Criar etapa 7
                this.criarEtapa7();
            }
        }
    }
    
    criarEtapa7() {
        const etapa7 = {
            numero: 7,
            titulo: 'Programar Data da Manutenção',
            categoria: 'ADMINISTRATIVO',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null
        };
        this.etapas.push(etapa7);
    }
    
    concluirEtapa7(dataManutencao, usuario) {
        const etapa = this.etapas.find(e => e.numero === 7);
        if (etapa) {
            etapa.dados.dataManutencao = dataManutencao;
            etapa.status = 'CONCLUIDA';
            etapa.expandida = false;
            etapa.conclusao = {
                usuario: usuario.nomeCompleto,
                dataHora: new Date()
            };
            this.criarEtapa8();
        }
    }
    
    criarEtapa8() {
        const etapa8 = {
            numero: 8,
            titulo: 'Realização da Manutenção',
            categoria: 'TECNICO',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null
        };
        this.etapas.push(etapa8);
    }
    
    concluirEtapa8(descricaoServico, fotos, usuario) {
        const etapa = this.etapas.find(e => e.numero === 8);
        if (etapa) {
            etapa.dados = { descricaoServico, fotos };
            etapa.status = 'CONCLUIDA';
            etapa.expandida = false;
            etapa.conclusao = {
                usuario: usuario.nomeCompleto,
                dataHora: new Date()
            };
            this.criarEtapa9();
        }
    }
    
    criarEtapa9() {
        const etapa9 = {
            numero: 9,
            titulo: 'Finalizar Chamado',
            categoria: 'SOLICITANTE',
            status: 'EM_ANDAMENTO',
            expandida: true,
            dados: {},
            conclusao: null
        };
        this.etapas.push(etapa9);
    }
    
    concluirEtapa9(confirmacao, usuario) {
        const etapa = this.etapas.find(e => e.numero === 9);
        if (etapa) {
            etapa.dados.confirmacao = confirmacao;
            etapa.status = 'CONCLUIDA';
            etapa.expandida = false;
            etapa.conclusao = {
                usuario: usuario.nomeCompleto,
                dataHora: new Date()
            };
            
            // Marcar chamado como finalizado
            this.status = 'FINALIZADO';
        }
    }
    
    // Verificar permissão do usuário para editar etapa
    podeEditarEtapa(etapaNumero, usuarioPerfil) {
        let etapa;
        
        // Verificar se é uma etapa principal
        if (Number.isInteger(etapaNumero)) {
            etapa = this.etapas.find(e => e.numero === etapaNumero);
        } else {
            // É uma subetapa
            const etapa5 = this.etapas.find(e => e.numero === 5);
            if (etapa5 && etapa5.subetapas) {
                etapa = etapa5.subetapas.find(s => s.numero === etapaNumero);
            }
        }
        
        if (!etapa) return false;
        if (etapa.status === 'CONCLUIDA') return false;
        
        // Verificar categoria
        const categoriaMap = {
            'SOLICITANTE': 'SOLICITANTE',
            'ADMINISTRATIVO': 'ADMINISTRATIVO',
            'TECNICO': 'TECNICO',
            'COMPRADOR': 'COMPRADOR',
            'GESTOR': 'ADMIN' // Gestor é o ADMIN
        };
        
        return categoriaMap[etapa.categoria] === usuarioPerfil;
    }
    
    // Alternar expansão da etapa
    toggleEtapa(etapaNumero) {
        let etapa;
        
        if (Number.isInteger(etapaNumero)) {
            etapa = this.etapas.find(e => e.numero === etapaNumero);
        } else {
            const etapa5 = this.etapas.find(e => e.numero === 5);
            if (etapa5 && etapa5.subetapas) {
                etapa = etapa5.subetapas.find(s => s.numero === etapaNumero);
            }
        }
        
        if (etapa) {
            etapa.expandida = !etapa.expandida;
        }
    }
}

// ==================== GERENCIADOR DE CHAMADOS ==================== //

class GerenciadorChamados {
    constructor() {
        this.chamados = this.carregarChamados();
        this.contadorId = this.chamados.length > 0 
            ? Math.max(...this.chamados.map(c => c.id)) + 1 
            : 1;
    }
    
    carregarChamados() {
        const dados = localStorage.getItem('chamadosFluxo');
        if (!dados) return [];
        
        // JSON.parse retorna plain objects — precisamos reidratar como instâncias de Chamado
        // para que os métodos (podeEditarEtapa, toggleEtapa, etc.) existam
        const parsed = JSON.parse(dados);
        return parsed.map(plain => {
            const chamado = Object.create(Chamado.prototype);
            Object.assign(chamado, plain);
            return chamado;
        });
    }
    
    salvarChamados() {
        localStorage.setItem('chamadosFluxo', JSON.stringify(this.chamados));
    }
    
    criarChamado(titulo, observacao, unidade, solicitante) {
        const chamado = new Chamado(this.contadorId++, titulo, observacao, unidade, solicitante);
        this.chamados.push(chamado);
        this.salvarChamados();
        return chamado;
    }
    
    getChamado(id) {
        // Comparar como número para evitar bug de tipo string vs number após localStorage
        return this.chamados.find(c => Number(c.id) === Number(id));
    }
    
    getChamadosDoUsuario(usuario) {
        if (usuario.perfil === 'ADMIN') {
            return this.chamados; // Admin vê todos
        }
        
        // Outros usuários veem chamados onde são solicitantes ou têm etapas para trabalhar
        return this.chamados.filter(chamado => {
            // Se é o solicitante
            if (chamado.solicitante.usuario === usuario.usuario) {
                return true;
            }
            
            // Se tem alguma etapa em andamento da sua categoria
            const temEtapaParaTrabalhar = chamado.etapas.some(etapa => {
                // Verificar etapa principal
                if (etapa.status === 'EM_ANDAMENTO') {
                    const categoriaMap = {
                        'SOLICITANTE': 'SOLICITANTE',
                        'ADMINISTRATIVO': 'ADMINISTRATIVO',
                        'TECNICO': 'TECNICO',
                        'COMPRADOR': 'COMPRADOR',
                        'GESTOR': 'ADMIN'
                    };
                    if (categoriaMap[etapa.categoria] === usuario.perfil) {
                        return true;
                    }
                }
                
                // Verificar subetapas
                if (etapa.subetapas && etapa.subetapas.length > 0) {
                    return etapa.subetapas.some(subetapa => {
                        if (subetapa.status === 'EM_ANDAMENTO') {
                            const categoriaMap = {
                                'SOLICITANTE': 'SOLICITANTE',
                                'ADMINISTRATIVO': 'ADMINISTRATIVO',
                                'TECNICO': 'TECNICO',
                                'COMPRADOR': 'COMPRADOR',
                                'GESTOR': 'ADMIN'
                            };
                            return categoriaMap[subetapa.categoria] === usuario.perfil;
                        }
                        return false;
                    });
                }
                
                return false;
            });
            
            return temEtapaParaTrabalhar;
        });
    }
    
    atualizarChamado(chamado) {
        const index = this.chamados.findIndex(c => Number(c.id) === Number(chamado.id));
        if (index !== -1) {
            this.chamados[index] = chamado;
            this.salvarChamados();
        }
    }
}

// Exportar para uso global
window.Chamado = Chamado;
window.GerenciadorChamados = GerenciadorChamados;
window.gerenciadorChamados = new GerenciadorChamados();