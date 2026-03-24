// src/schema.js

/**
 * GUIA DO BANCO DE DADOS (FIREBASE FIRESTORE)
 * -------------------------------------------
 * * 1. Coleção: "series"
 * Documento Exemplo:
 * {
 * nome: "Pequenos Exploradores",
 * capa: "https://...",
 * linkAmazon: "https://..." 
 * }
 * * 2. Coleção: "livros"
 * Documento Exemplo:
 * {
 * titulo: "Pequenos Exploradores do Espaço",
 * serieNome: "Pequenos Exploradores",
 * volume: "1",
 * categoria: "Infantil",
 * capa: "https://...",
 * linkAmazon: "https://amazon...", 
 * linkUiclap: "https://loja.uiclap...", 
 * precoFisico: "29,90",
 * precoDigital: "9,90",
 * arquivoPdf: "https://firebasestorage...", 
 * acessos: 150,
 * criadoEm: timestamp,
 * imagensReais: [ { url: "...", titulo: "...", legenda: "..." } ]
 * }
 * * 3. Coleção: "vendas" (Gerada automaticamente pelo Webhook do Asaas)
 * Documento Exemplo:
 * {
 * clienteNome: "João da Silva",
 * clienteEmail: "joao@email.com",
 * livroId: "abc123xyz",
 * livroTitulo: "Pequenos Exploradores do Espaço",
 * valor: 9.90,
 * status: "PAGO", // Pode ser PENDENTE ou PAGO
 * formaPagamento: "PIX", // PIX, CREDIT_CARD, BOLETO
 * asaasId: "pay_123456",
 * criadoEm: timestamp,
 * pagoEm: timestamp
 * }
 * * 4. Coleção: "cliques" (O Rastreador do Analytics)
 * Documento Exemplo:
 * {
 * livroId: "abc123xyz",
 * tipo: "FISICO", // Pode ser FISICO ou DIGITAL
 * criadoEm: timestamp
 * }
 * * 5. Coleção: "fluxo_caixa" (O DRE / Gestão Financeira)
 * Documento Exemplo:
 * {
 * tipo: "CUSTO", // Pode ser CUSTO ou RECEITA_EXTERNA
 * descricao: "Tráfego Meta Ads",
 * valor: 150.00,
 * data: timestamp
 * }
 */

// Use este molde no useState do seu Admin.jsx para criar um NOVO livro vazio
// OBS: linkAsaas foi removido, pois a cobrança agora é gerada dinamicamente via API
export const moldeLivroVazio = {
    titulo: '',
    serieNome: '',
    volume: '',
    categoria: '',
    capa: '',
    linkAmazon: '',
    linkUiclap: '',
    precoFisico: '',
    precoDigital: '',
    arquivoPdf: ''
};

// Molde para nova série
export const moldeSerieVazia = {
    nome: '',
    capa: '',
    linkAmazon: ''
};

// Constantes padronizadas para evitar erros de digitação no código
export const COLECOES = {
  LIVROS: "livros",
  SERIES: "series",
  VENDAS: "vendas",
  CLIQUES: "cliques",
  FLUXO_CAIXA: "fluxo_caixa"
};