import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../firebase'; 
import { collection, getDocs, query, where, doc, updateDoc, increment, addDoc, serverTimestamp } from 'firebase/firestore'; // addDoc e serverTimestamp adicionados
import Layout from '../components/Layout';
import CheckoutModal from '../components/CheckoutModal'; // Importando o modal de pagamento

export default function Serie() {
  const { nomeSerie } = useParams();
  const navigate = useNavigate();
  const [livros, setLivros] = useState([]);
  const [livroParaCheckout, setLivroParaCheckout] = useState(null); // Estado para controlar o modal

  useEffect(() => {
    const fetchLivros = async () => {
      const q = query(collection(db, "livros"), where("serieNome", "==", nomeSerie));
      const snap = await getDocs(q);
      setLivros(snap.docs.map(d => ({id: d.id, ...d.data()})));
    };
    fetchLivros();
  }, [nomeSerie]);

  // Função para ir para a página de detalhes do livro
  const irParaLivro = async (id) => {
    navigate(`/livro/${id}`);
    try {
        const livroRef = doc(db, "livros", id);
        await updateDoc(livroRef, { acessos: increment(1) });
    } catch (e) { console.error(e); }
  };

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

  return (
    <Layout>
      <div className="top-actions-container" style={{marginBottom: 30}}>
        <button onClick={() => navigate('/colecoes')} className="btn-back">
          <span className="icon-voltar">←</span>
          <span className="text-voltar" style={{marginLeft: '8px'}}>Voltar para Coleções</span>
        </button>
      </div>
      
      <h1 className="page-title">{nomeSerie}</h1>
      
      <div className="grid-cards mobile-grid-2">
        {livros.length === 0 && <p>Nenhum livro cadastrado nesta série.</p>}
        {livros.map(livro => (
          <div key={livro.id} className="card-container" style={{ display: 'flex', flexDirection: 'column' }}>
            
            {/* O CARD DO LIVRO (Clica e vai pros detalhes) */}
            <div className="card" onClick={() => irParaLivro(livro.id)}>
              <div className="card-img-wrapper"><img src={livro.capa} alt={livro.titulo} /></div>
              <h3 className="card-title">{livro.titulo}</h3>
            </div>

            {/* ÁREA DOS BOTÕES (Embaixo do card) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              
              {/* BOTÃO DO LIVRO FÍSICO */}
              {livro.linkAmazon && (
                <a 
                  href={livro.linkAmazon} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn-amazon" 
                  style={{ width: '100%', padding: '10px', margin: 0, textAlign: 'center', boxSizing: 'border-box' }}
                  onClick={() => registrarClique(livro.id, 'FISICO')} // Espião do Físico
                >
                  Físico (R$ {livro.precoFisico}) 🛒
                </a>
              )}

              {/* BOTÃO DO LIVRO DIGITAL */}
              {livro.precoDigital && (
                <button 
                  className="btn-digital" 
                  style={{ width: '100%', padding: '10px', margin: 0, border: 'none', cursor: 'pointer', boxSizing: 'border-box' }}
                  onClick={() => {
                    registrarClique(livro.id, 'DIGITAL'); // Espião do Digital
                    setLivroParaCheckout(livro); // Abre o modal do Asaas
                  }}
                >
                  Digital (R$ {livro.precoDigital}) 📄
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* --- RENDERIZANDO O MODAL DE PAGAMENTO --- */}
      {livroParaCheckout && (
        <CheckoutModal 
          livro={livroParaCheckout} 
          onClose={() => setLivroParaCheckout(null)} 
        />
      )}
    </Layout>
  );
}