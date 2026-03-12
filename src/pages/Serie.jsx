import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../firebase'; 
import { collection, getDocs, query, where, doc, updateDoc, increment } from 'firebase/firestore';
import Layout from '../components/Layout';

export default function Serie() {
  const { nomeSerie } = useParams();
  const navigate = useNavigate();
  const [livros, setLivros] = useState([]);

  useEffect(() => {
    const fetchLivros = async () => {
      const q = query(collection(db, "livros"), where("serieNome", "==", nomeSerie));
      const snap = await getDocs(q);
      setLivros(snap.docs.map(d => ({id: d.id, ...d.data()})));
    };
    fetchLivros();
  }, [nomeSerie]);

  const irParaLivro = async (id) => {
    navigate(`/livro/${id}`);
    try {
        const livroRef = doc(db, "livros", id);
        await updateDoc(livroRef, { acessos: increment(1) });
    } catch (e) { console.error(e); }
  };

  return (
    <Layout>
      <button onClick={() => navigate('/colecoes')} className="btn-back">← Voltar para Coleções</button>
      <h1 className="page-title">{nomeSerie}</h1>
      
      <div className="grid-cards mobile-grid-2">
        {livros.length === 0 && <p>Nenhum livro cadastrado nesta série.</p>}
        {livros.map(livro => (
          <div key={livro.id} className="card-container">
            <div className="card" onClick={() => irParaLivro(livro.id)}>
              <div className="card-img-wrapper"><img src={livro.capa} alt={livro.titulo} /></div>
              <h3 className="card-title">{livro.titulo}</h3>
            </div>
            {livro.linkAmazon && (
              <a href={livro.linkAmazon} target="_blank" rel="noopener noreferrer" className="btn-amazon">
                🛒 <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" />
              </a>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}