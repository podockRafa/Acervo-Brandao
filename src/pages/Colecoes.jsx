import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase'; 
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import Layout from '../components/Layout';

export default function Colecoes() {
  const navigate = useNavigate();
  const [listaSeries, setListaSeries] = useState([]);

  useEffect(() => {
    const fetchSeries = async () => {
      const q = query(collection(db, "series"), orderBy("nome"));
      const snap = await getDocs(q);
      setListaSeries(snap.docs.map(d => ({id: d.id, ...d.data()})));
    };
    fetchSeries();
  }, []);

  return (
    <Layout>
      <h1 className="page-title">Nossas Coleções</h1>
      <p className="page-subtitle">Selecione uma série para acessar o conteúdo digital.</p>
      
      <div className="grid-cards mobile-grid-2">
        {listaSeries.length === 0 && <p style={{color:'#999'}}>Nenhuma série cadastrada.</p>}
        {listaSeries.map(serie => (
          <div key={serie.id} className="card-container">
            <div className="card" onClick={() => navigate(`/serie/${encodeURIComponent(serie.nome)}`)}>
              <div className="card-img-wrapper"><img src={serie.capa} alt={serie.nome} /></div>
              <h3 className="card-title">{serie.nome}</h3>
              <div className="card-meta">Abrir →</div>
            </div>
            {serie.linkAmazon && (
              <a href={serie.linkAmazon} target="_blank" rel="noopener noreferrer" className="btn-amazon">
                🛒 <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" />
              </a>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}