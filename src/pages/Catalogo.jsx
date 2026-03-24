import { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore'; // <-- addDoc e serverTimestamp adicionados aqui
import Layout from '../components/Layout';
import CheckoutModal from '../components/CheckoutModal';

export default function Catalogo() {
  const [livros, setLivros] = useState([]);
  const [filtroSerie, setFiltroSerie] = useState("Todas");
  const [imgExpandida, setImgExpandida] = useState(null);
  const [livroParaCheckout, setLivroParaCheckout] = useState(null);

  useEffect(() => {
    const fetchTodosOsLivros = async () => {
      try {
        const snap = await getDocs(collection(db, "livros"));
        setLivros(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error("Erro ao buscar livros:", error);
      }
    };
    fetchTodosOsLivros();
  }, []);

  // --- FUNÇÃO DO ESPIÃO DE CLIQUES ---
  const registrarClique = async (livroId, tipoClique) => {
    try {
      await addDoc(collection(db, "cliques"), {
        livroId: livroId,
        tipo: tipoClique, // 'DIGITAL' ou 'FISICO'
        criadoEm: serverTimestamp()
      });
    } catch (error) {
      console.error("Erro ao registrar clique:", error);
    }
  };

  const seriesDisponiveis = ["Todas", ...new Set(livros.map(l => l.serieNome).filter(Boolean))];

  const livrosFiltrados = filtroSerie === "Todas" 
    ? livros 
    : livros.filter(l => l.serieNome === filtroSerie);

  return (
    <Layout>
      {/* Cabeçalho */}
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 className="page-title">Nossos Livros</h1>
        <p className="page-subtitle" style={{ maxWidth: '650px', margin: '0 auto', lineHeight: '1.6' }}>
          Explore nosso acervo! Escolha receber o livro físico em casa ou adquira a versão digital para imprimir você mesmo.
        </p>
      </div>
      
      {/* Filtros */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
        <div style={{ background: '#f8f9fa', padding: '15px 25px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
          <label style={{ marginRight: '10px', fontWeight: 'bold', color: '#2c3e50' }}>Filtrar por Coleção:</label>
          <select 
            value={filtroSerie} 
            onChange={(e) => setFiltroSerie(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ced6e0', fontSize: '1rem', cursor: 'pointer' }}
          >
            {seriesDisponiveis.map(serie => (
              <option key={serie} value={serie}>{serie}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grade de Livros */}
      <div className="grid-loja mobile-grid-2">
        {livrosFiltrados.map(livro => (
          <div key={livro.id} className="card card-loja">
            
            {/* Capa e Informações */}
            <div onClick={() => setImgExpandida(livro.capa)} style={{ cursor: 'zoom-in' }}>
              <div className="card-img-wrapper">
                <img src={livro.capa} alt={livro.titulo} />
              </div>
              <h3 className="card-title">{livro.titulo}</h3>
              <p className="card-meta" style={{ color: '#c0392b', fontWeight: 'bold', marginTop: '5px' }}>
                {livro.serieNome}
              </p>
            </div>
            
            {/* Seção de Vendas */}
            <div className="card-actions-wrapper" style={{ marginTop: '15px' }}>
              
              {/* Botão Físico */}
              {livro.linkAmazon && (
                <div style={{ marginBottom: '12px' }}>
                  {livro.precoFisico && (
                    <p style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px', color: '#2c3e50', textAlign: 'center' }}>
                      Físico: R$ {livro.precoFisico}
                    </p>
                  )}
                  <a 
                    href={livro.linkAmazon} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-amazon"
                    onClick={() => registrarClique(livro.id, 'FISICO')} // <-- ESPIÃO DO FÍSICO
                  >
                    Garantir Exemplar 🛒
                  </a>
                </div>
              )}

              {/* Botão Digital */}
              {livro.precoDigital && (
                <div>
                  <p style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px', color: '#27ae60', textAlign: 'center' }}>
                    Digital: R$ {livro.precoDigital}
                  </p>
                  <button 
                    onClick={() => {
                      registrarClique(livro.id, 'DIGITAL'); // <-- ESPIÃO DO DIGITAL
                      setLivroParaCheckout(livro);
                    }}
                    className="btn-digital"
                    style={{ border: 'none', cursor: 'pointer', width: '100%', display: 'block' }}
                  >
                    Adquirir Digital 📄
                  </button>
                </div>
              )}

            </div>
          </div>
        ))}
      </div>

      {/* MODAL DE CHECKOUT */}
      {livroParaCheckout && (
        <CheckoutModal 
          livro={livroParaCheckout} 
          onClose={() => setLivroParaCheckout(null)} 
        />
      )}

      {/* LIGHTBOX DE IMAGEM */}
      {imgExpandida && (
        <div className="lightbox" onClick={() => setImgExpandida(null)}>
          <button className="btn-close-lightbox">×</button>
          <div className="lightbox-content">
            <img src={imgExpandida} alt="Capa Expandida" />
          </div>
        </div>
      )}
    </Layout>
  );
}