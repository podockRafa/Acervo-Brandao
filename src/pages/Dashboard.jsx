import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard({ listaVendas, listaLivros = [] }) {
  const [filtroTempo, setFiltroTempo] = useState('30'); 
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  
  // Estados do Banco de Dados Extra (Fluxo de Caixa e Cliques)
  const [fluxoCaixa, setFluxoCaixa] = useState([]);
  const [listaCliques, setListaCliques] = useState([]); // O ESTADO DO ESPIÃO
  const [novoRegistro, setNovoRegistro] = useState({ tipo: 'CUSTO', descricao: '', valor: '' });
  const [isSalvando, setIsSalvando] = useState(false);
  const [taxaImposto, setTaxaImposto] = useState(6); 

  // Busca TUDO do banco ao carregar a tela
  useEffect(() => {
    const carregarDadosExtras = async () => {
      try {
        const snapFluxo = await getDocs(collection(db, "fluxo_caixa"));
        setFluxoCaixa(snapFluxo.docs.map(d => ({id: d.id, ...d.data()})));

        const snapCliques = await getDocs(collection(db, "cliques"));
        setListaCliques(snapCliques.docs.map(d => ({id: d.id, ...d.data()})));
      } catch (error) {
        console.error("Erro ao buscar dados extras do Dashboard:", error);
      }
    };
    carregarDadosExtras();
  }, []);

  const salvarRegistroFinanceiro = async () => {
    if (!novoRegistro.descricao || !novoRegistro.valor) return alert('Preencha descrição e valor!');
    setIsSalvando(true);
    try {
      const docRef = await addDoc(collection(db, "fluxo_caixa"), {
        tipo: novoRegistro.tipo, descricao: novoRegistro.descricao, valor: Number(novoRegistro.valor), data: serverTimestamp()
      });
      setFluxoCaixa([...fluxoCaixa, { id: docRef.id, tipo: novoRegistro.tipo, descricao: novoRegistro.descricao, valor: Number(novoRegistro.valor), data: new Date() }]);
      setNovoRegistro({ tipo: 'CUSTO', descricao: '', valor: '' });
    } catch (error) { console.error(error); alert('Erro ao salvar registro.'); }
    setIsSalvando(false);
  };

  // --- 1. LÓGICA DE FILTRAGEM DE TEMPO ---
  const agora = new Date();
  const hojeInicio = new Date(); hojeInicio.setHours(0, 0, 0, 0);
  const hojeFim = new Date(); hojeFim.setHours(23, 59, 59, 999);
  
  const filtrarPorData = (item, campoData) => {
    if (filtroTempo === 'tudo') return true;
    let dataItem = new Date();
    if (item[campoData]) {
      if (item[campoData].toDate) dataItem = item[campoData].toDate();
      else if (item[campoData].seconds) dataItem = new Date(item[campoData].seconds * 1000);
      else dataItem = new Date(item[campoData]);
    } else return false;
    
    if (filtroTempo === 'hoje') return dataItem >= hojeInicio && dataItem <= hojeFim;
    const diffDias = (agora - dataItem) / (1000 * 60 * 60 * 24);
    if (filtroTempo === '7') return diffDias <= 7;
    if (filtroTempo === '30') return diffDias <= 30;
    if (filtroTempo === 'ano') return diffDias <= 365;
    return true;
  };

  const vendasFiltradas = listaVendas.filter(v => filtrarPorData(v, 'criadoEm'));
  const fluxoFiltrado = fluxoCaixa.filter(f => filtrarPorData(f, 'data'));
  const cliquesFiltrados = listaCliques.filter(c => filtrarPorData(c, 'criadoEm')); // FILTRANDO OS CLIQUES TAMBÉM

  // --- 2. CÁLCULO GERAL (DRE COM IMPOSTO) ---
  const vendasPagas = vendasFiltradas.filter(v => v.status === 'PAGO');
  const vendasPendentes = vendasFiltradas.filter(v => v.status === 'PENDENTE');
  const receitaDigitalBruta = vendasPagas.reduce((acc, curr) => acc + Number(curr.valor || 0), 0);
  
  let totalTaxasAsaas = 0;
  vendasPagas.forEach(v => {
    if (v.formaPagamento === 'PIX' || v.formaPagamento === 'BOLETO') totalTaxasAsaas += 0.99;
    else if (v.formaPagamento === 'CREDIT_CARD') totalTaxasAsaas += (Number(v.valor) * 0.0199) + 0.49;
  });

  const custosExtras = fluxoFiltrado.filter(f => f.tipo === 'CUSTO').reduce((acc, curr) => acc + curr.valor, 0);
  const receitasExternas = fluxoFiltrado.filter(f => f.tipo === 'RECEITA_EXTERNA').reduce((acc, curr) => acc + curr.valor, 0);

  const receitaGlobalBruta = receitaDigitalBruta + receitasExternas;
  const totalDespesas = totalTaxasAsaas + custosExtras;
  
  const lucroBruto = receitaGlobalBruta - totalDespesas;
  const impostoCalculado = lucroBruto > 0 ? lucroBruto * (Number(taxaImposto) / 100) : 0;
  const lucroLiquido = lucroBruto - impostoCalculado;

  // --- 3. O ANALISTA VIRTUAL ---
  const taxaConversaoGeral = cliquesFiltrados.filter(c => c.tipo === 'DIGITAL').length > 0 
      ? ((vendasPagas.length / cliquesFiltrados.filter(c => c.tipo === 'DIGITAL').length) * 100).toFixed(1) 
      : 0;

  const vendasPorLivro = {};
  vendasPagas.forEach(v => { vendasPorLivro[v.livroTitulo] = (vendasPorLivro[v.livroTitulo] || 0) + 1; });
  const dadosBarras = Object.keys(vendasPorLivro).sort((a, b) => vendasPorLivro[b] - vendasPorLivro[a]).slice(0, 5).map(titulo => ({ name: titulo.length > 15 ? titulo.substring(0, 15) + '...' : titulo, Vendas: vendasPorLivro[titulo] }));

  let textoAnalista = "Aguardando mais dados para gerar uma análise.";
  if (vendasPagas.length > 0) {
    const topLivro = dadosBarras[0]?.name || "N/A";
    textoAnalista = `A conversão de cliques para vendas pagas é de ${taxaConversaoGeral}%. O produto líder no momento é "${topLivro}". `;
    if (taxaConversaoGeral > 30) textoAnalista += "Sua taxa de conversão está EXCELENTE! Foco agora é injetar mais tráfego.";
    else if (taxaConversaoGeral > 15) textoAnalista += "Conversão na média. Muitos boletos ou pix sendo gerados e não pagos. Tente enviar um e-mail de recuperação.";
    else textoAnalista += "Atenção: Muitas desistências. Verifique se o preço ou a página de vendas precisam de melhorias.";
  }

  // --- 4. DADOS PARA OS GRÁFICOS PIZZA ---
  const pagamentoMap = {};
  vendasPagas.forEach(v => {
    const forma = v.formaPagamento === 'CREDIT_CARD' ? 'Cartão' : v.formaPagamento === 'PIX' ? 'Pix' : v.formaPagamento === 'BOLETO' ? 'Boleto' : 'Outros';
    pagamentoMap[forma] = (pagamentoMap[forma] || 0) + 1;
  });
  const dadosPizza = Object.keys(pagamentoMap).map(key => ({ name: key, value: pagamentoMap[key] }));

  // --- 5. TABELA ANALÍTICA DE PRODUTOS (COM OS CLIQUES REAIS) ---
  const categoriasUnicas = [...new Set(listaLivros.map(l => l.categoria).filter(Boolean))];
  const analiseProdutos = listaLivros
    .filter(livro => filtroCategoria === 'todas' ? true : livro.categoria === filtroCategoria)
    .map(livro => {
      const pagas = vendasPagas.filter(v => v.livroId === livro.id);
      
      let receitaBrutaLivro = 0;
      let taxasAsaasLivro = 0;
      pagas.forEach(v => {
        const valorOriginal = Number(v.valor || 0);
        receitaBrutaLivro += valorOriginal;
        if (v.formaPagamento === 'PIX' || v.formaPagamento === 'BOLETO') taxasAsaasLivro += 0.99;
        else if (v.formaPagamento === 'CREDIT_CARD') taxasAsaasLivro += (valorOriginal * 0.0199) + 0.49;
      });

      // MATEMÁTICA DOS CLIQUES AQUI!
      const cliquesDesteLivro = cliquesFiltrados.filter(c => c.livroId === livro.id);
      const cliquesDigitais = cliquesDesteLivro.filter(c => c.tipo === 'DIGITAL').length;
      const cliquesFisicos = cliquesDesteLivro.filter(c => c.tipo === 'FISICO').length;
      
      const conversaoProduto = cliquesDigitais > 0 ? ((pagas.length / cliquesDigitais) * 100).toFixed(1) : 0;

      return { 
        id: livro.id, titulo: livro.titulo, categoria: livro.categoria, 
        qtdPagas: pagas.length, receitaBruta: receitaBrutaLivro, taxas: taxasAsaasLivro, 
        receitaLiquida: receitaBrutaLivro - taxasAsaasLivro,
        cliquesDigital: cliquesDigitais, cliquesFisico: cliquesFisicos, conversao: conversaoProduto
      };
    }).sort((a, b) => b.receitaLiquida - a.receitaLiquida);

  const CORES_PIZZA = ['#2c3e50', '#3498db', '#95a5a6', '#7f8c8d'];
  const cardStyle = { background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'center' };
  const inputStyleFin = { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' };

  return (
    <div style={{ flex: 1, background: '#f8fafc', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: 15 }}>
        <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.4rem' }}>Inteligência e DRE</h3>
        <select value={filtroTempo} onChange={(e) => setFiltroTempo(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
          <option value="hoje">Hoje (00:00 às 23:59)</option>
          <option value="7">Últimos 7 dias</option>
          <option value="30">Últimos 30 dias</option>
          <option value="ano">Últimos 365 dias</option>
          <option value="tudo">Todo o Período</option>
        </select>
      </div>

      <div style={{ background: '#eff6ff', borderLeft: '4px solid #3b82f6', padding: '15px 20px', borderRadius: '4px', marginBottom: '30px' }}>
        <h4 style={{ margin: '0 0 5px 0', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: 5 }}>🤖 O Analista Diz:</h4>
        <p style={{ margin: 0, color: '#1e40af', fontSize: '14px', lineHeight: '1.5' }}>{textoAnalista}</p>
      </div>
      
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px dashed #cbd5e1', marginBottom: '30px' }}>
        <h4 style={{ margin: '0 0 15px 0', color: '#334155', fontSize: '14px' }}>➕ Lançamentos e Impostos</h4>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={novoRegistro.tipo} onChange={e => setNovoRegistro({...novoRegistro, tipo: e.target.value})} style={{...inputStyleFin, background: '#f1f5f9'}}>
            <option value="CUSTO">🔴 Custo Extra</option>
            <option value="RECEITA_EXTERNA">🟢 Receita (Amazon/Uiclap)</option>
          </select>
          <input placeholder="Descrição" value={novoRegistro.descricao} onChange={e => setNovoRegistro({...novoRegistro, descricao: e.target.value})} style={{...inputStyleFin, flex: 1}} />
          <input type="number" placeholder="Valor (R$)" value={novoRegistro.valor} onChange={e => setNovoRegistro({...novoRegistro, valor: e.target.value})} style={{...inputStyleFin, width: 100}} />
          <button onClick={salvarRegistroFinanceiro} disabled={isSalvando} style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', padding: '0 20px', height: 38, fontWeight: 'bold', cursor: 'pointer' }}>
            {isSalvando ? 'Salvando...' : 'Salvar'}
          </button>
          
          <div style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: 15, marginLeft: 5, display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>Alíquota IR (%):</label>
            <input type="number" step="0.1" value={taxaImposto} onChange={e => setTaxaImposto(e.target.value)} style={{...inputStyleFin, width: 70, padding: 8}} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <div style={{ ...cardStyle, flex: 1, borderBottom: '4px solid #3b82f6' }}>
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>Faturamento Bruto</span>
          <h2 style={{ margin: '5px 0 0 0', color: '#0f172a' }}>R$ {receitaGlobalBruta.toFixed(2).replace('.', ',')}</h2>
        </div>
        <div style={{ ...cardStyle, flex: 1, borderBottom: '4px solid #f59e0b' }}>
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>Despesas & Taxas (Asaas)</span>
          <h2 style={{ margin: '5px 0 0 0', color: '#f59e0b' }}>- R$ {totalDespesas.toFixed(2).replace('.', ',')}</h2>
        </div>
        <div style={{ ...cardStyle, flex: 1, borderBottom: '4px solid #ef4444' }}>
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>Previsão de Impostos</span>
          <h2 style={{ margin: '5px 0 0 0', color: '#ef4444' }}>- R$ {impostoCalculado.toFixed(2).replace('.', ',')}</h2>
        </div>
        <div style={{ ...cardStyle, flex: 1.5, background: '#10b981', color: 'white', border: 'none' }}>
          <span style={{ fontSize: '12px', opacity: 0.9, fontWeight: 'bold' }}>LUCRO LÍQUIDO REAL</span>
          <h1 style={{ margin: '5px 0 0 0', fontSize: '26px' }}>R$ {lucroLiquido.toFixed(2).replace('.', ',')}</h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '30px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h4 style={{ margin: '0 0 20px 0', color: '#334155', fontSize: '14px' }}>Top 5 - Mais Vendidos</h4>
          <div style={{ height: '220px' }}>
            {dadosBarras.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dadosBarras} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={30}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                  <Bar dataKey="Vendas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: '13px' }}>Sem dados.</div>}
          </div>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h4 style={{ margin: '0 0 20px 0', color: '#334155', fontSize: '14px' }}>Meios de Pagamento</h4>
          <div style={{ height: '220px' }}>
            {dadosPizza.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={dadosPizza} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value" >
                    {dadosPizza.map((entry, index) => <Cell key={`cell-${index}`} fill={CORES_PIZZA[index % CORES_PIZZA.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>Sem dados.</div>}
          </div>
        </div>
      </div>

      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h4 style={{ margin: 0, color: '#334155', fontSize: '15px' }}>📋 Tabela Dinâmica de Produtos</h4>
          <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)} style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }}>
            <option value="todas">Todas as Categorias</option>
            {categoriasUnicas.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
          <thead>
            <tr>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px' }}>Produto</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px' }}>Pagos</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', color: '#3b82f6', fontSize: '12px' }}>Cliques (Digital)</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', color: '#8b5cf6', fontSize: '12px' }}>Conversão</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', color: '#e67e22', fontSize: '12px' }}>Cliques (Físico)</th>
              <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px' }}>Bruto</th>
              <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #e2e8f0', color: '#10b981', fontSize: '12px' }}>LÍQUIDO</th>
            </tr>
          </thead>
          <tbody>
            {analiseProdutos.map(prod => (
              <tr key={prod.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px', fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>{prod.titulo}</td>
                <td style={{ padding: '12px', fontSize: '13px', color: '#10b981', fontWeight: 'bold', textAlign: 'center' }}>{prod.qtdPagas}</td>
                <td style={{ padding: '12px', fontSize: '13px', color: '#3b82f6', textAlign: 'center' }}>{prod.cliquesDigital} 🖱️</td>
                <td style={{ padding: '12px', fontSize: '13px', color: '#8b5cf6', fontWeight: 'bold', textAlign: 'center' }}>{prod.conversao}%</td>
                <td style={{ padding: '12px', fontSize: '13px', color: '#e67e22', textAlign: 'center' }}>{prod.cliquesFisico} 🖱️</td>
                <td style={{ padding: '12px', fontSize: '13px', color: '#64748b', textAlign: 'right' }}>R$ {prod.receitaBruta.toFixed(2).replace('.', ',')}</td>
                <td style={{ padding: '12px', fontSize: '13px', fontWeight: 'bold', color: '#10b981', textAlign: 'right' }}>R$ {prod.receitaLiquida.toFixed(2).replace('.', ',')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}