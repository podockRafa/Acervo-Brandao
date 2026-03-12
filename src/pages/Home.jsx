import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase'; 
import { collection, getDocs, query, orderBy, limit, doc, updateDoc, increment } from 'firebase/firestore';
import Layout from '../components/Layout';

export default function Home() {
  const navigate = useNavigate();
  const [ultimosLivros, setUltimosLivros] = useState([]);
  const [maisAcessados, setMaisAcessados] = useState([]);

  useEffect(() => {
    const fetchHomeData = async () => {
      const qRecentes = query(collection(db, "livros"), orderBy("criadoEm", "desc"), limit(4));
      const snapRecentes = await getDocs(qRecentes);
      setUltimosLivros(snapRecentes.docs.map(d => ({id: d.id, ...d.data()})));

      const qAcessos = query(collection(db, "livros"), orderBy("acessos", "desc"), limit(4));
      try {
        const snapAcessos = await getDocs(qAcessos);
        if (snapAcessos.docs.length > 0) {
            setMaisAcessados(snapAcessos.docs.map(d => ({id: d.id, ...d.data()})));
        } else {
            setMaisAcessados(snapRecentes.docs.map(d => ({id: d.id, ...d.data()})));
        }
      } catch (error) {
        setMaisAcessados(snapRecentes.docs.map(d => ({id: d.id, ...d.data()})));
      }
    };
    fetchHomeData();
  }, []);

  const irParaLivro = async (id) => {
    navigate(`/livro/${id}`);
    try {
        const livroRef = doc(db, "livros", id);
        await updateDoc(livroRef, { acessos: increment(1) });
    } catch (e) { console.error(e); }
  };

  return (
    <Layout>
      <div className="hero-section">
        <h1>Bem-vindo ao Acervo Brandão & Argollo</h1>
        <p>Referências visuais e conteúdos digitais exclusivos.</p>
        <button onClick={() => navigate('/colecoes')} className="btn-hero">Ver Todas as Coleções</button>
      </div>

      <h2 className="section-title">⭐ Mais Acessados</h2>
      <div className="grid-cards mobile-grid-2">
        {maisAcessados.map(livro => (
          <div key={livro.id} className="card" onClick={() => irParaLivro(livro.id)}>
            <div className="card-img-wrapper"><img src={livro.capa} alt={livro.titulo} /></div>
            <h3 className="card-title">{livro.titulo}</h3>
          </div>
        ))}
      </div>

      <div style={{height: 40}}></div>

      <h2 className="section-title">🚀 Últimos Lançamentos</h2>
      <div className="grid-cards mobile-grid-2">
        {ultimosLivros.map(livro => (
          <div key={livro.id} className="card" onClick={() => irParaLivro(livro.id)}>
            <div className="card-img-wrapper"><img src={livro.capa} alt={livro.titulo} /></div>
            <h3 className="card-title">{livro.titulo}</h3>
            {livro.serieNome && <span className="card-serie-tag">{livro.serieNome}</span>}
          </div>
        ))}
      </div>
    </Layout>
  );
}