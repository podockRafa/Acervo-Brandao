import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../firebase'; 
import { collection, getDocs, query } from 'firebase/firestore';
import Layout from '../components/Layout';

// Função auxiliar para descobrir se o link é de um vídeo
const isVideo = (url) => {
  if (!url) return false;
  return url.toLowerCase().includes('.mp4');
};

export default function DetalheLivro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [livro, setLivro] = useState(null);
  const [imgExpandida, setImgExpandida] = useState(null);

  useEffect(() => {
    const fetchUnico = async () => {
        const q = query(collection(db, "livros")); 
        const snap = await getDocs(q);
        const encontrado = snap.docs.find(d => d.id === id);
        
        if(encontrado) {
          let dados = {id: encontrado.id, ...encontrado.data()};
          if(dados.imagensReais && dados.imagensReais.length > 0) {
             dados.imagensReais.sort((a, b) => {
                const nomeA = a.titulo || "zzz"; 
                const nomeB = b.titulo || "zzz";

                // Deixa tudo minúsculo e tira espaços sobrando nas pontas para garantir o match perfeito
                const checkA = nomeA.trim().toLowerCase();
                const checkB = nomeB.trim().toLowerCase();

                if (checkA === "missão cumprida") return 1;
                if (checkB === "missão cumprida") return -1;

                return nomeA.localeCompare(nomeB);
             });
          }
          setLivro(dados);
        }
    }
    fetchUnico();
  }, [id]);

  // Função para fazer a tela rolar suavemente para o topo
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  if (!livro) return <Layout>Carregando...</Layout>;

  return (
    <Layout>
      
      {/* --- TOPO LIMPO (Botão Amazon removido daqui) --- */}
      <div className="top-actions-container" style={{display:'flex', alignItems:'center', marginBottom: 40}}>
        <button onClick={() => navigate(`/serie/${encodeURIComponent(livro.serieNome)}`)} className="btn-back">
          <span className="icon-voltar">←</span>
          <span className="text-voltar" style={{marginLeft: '8px'}}>Voltar para {livro.serieNome}</span>
        </button>
      </div>

      <div style={{textAlign: 'center', marginBottom: 30}}>
        <h1 className="page-title">{livro.titulo}</h1>
        <p className="page-subtitle">Referências visuais</p>
      </div>

      {/* --- INÍCIO DO BOX: DICA PARA OS RESPONSÁVEIS --- */}
      <div className="tips-box">
        <h3 className="tips-title">
          <span className="tips-icon">💡</span> Dica para os Responsáveis
        </h3>
        <p className="tips-text">
          Bem-vindos ao Acervo! Esta página foi criada para ser o complemento perfeito para as <strong>atividades do livro</strong>. Aqui, vocês encontrarão fotos reais (a grande maioria do acervo oficial da NASA e do ESO) para mostrar às crianças como o universo é de verdade.
        </p>
        <p className="tips-text" style={{marginBottom: '8px'}}>Para aproveitar ao máximo essa experiência, sugerimos:</p>
        <ul className="tips-list">
          <li><strong>Prepare o terreno:</strong> Dê uma olhadinha rápida nas imagens e textos antes de mostrar à criança. Assim, você pode escolher quais curiosidades e fotos vão brilhar mais aos olhos dela.</li>
          <li><strong>Dê vida à narrativa:</strong> A mágica acontece na sua voz! Quando for ler as legendas e as perguntas, mude a entonação; o seu entusiasmo será o combustível para a imaginação da criança.</li>
          <li><strong>Vão além:</strong> O espaço não tem fim e a curiosidade também não! Usem essas imagens como ponto de partida. Se a criança se interessar muito por algum assunto, pesquisem juntos por mais informações, fotos ou vídeos.</li>
        </ul>
      </div>
      {/* --- FIM DO BOX --- */}

      {/* --- GALERIA --- */}
      <div className="galeria-grid">
        {livro.imagensReais?.map((item, i) => (
           <div key={i} className="img-item" onClick={() => setImgExpandida(item)}>
             
             {/* A MÁGICA ACONTECE AQUI NA LISTA */}
             {isVideo(item.url) ? (
               <video 
                 src={item.url} 
                 width="100%" 
                 autoPlay 
                 loop 
                 muted 
                 playsInline 
                 style={{cursor: 'zoom-in', borderRadius: '8px', pointerEvents: 'none'}} 
               />
             ) : (
               <img src={item.url} loading="lazy" style={{cursor: 'zoom-in'}} alt={item.titulo} />
             )}

             <div style={{marginTop: 8, textAlign: 'left'}}>
               {item.titulo && <strong style={{display:'block', fontSize:'1rem', color:'#2c3e50'}}>{item.titulo}</strong>}
               {item.legenda && <p style={{margin:'2px 0 0 0', fontSize:'0.9rem', color:'#666', lineHeight:'1.4'}}>{item.legenda}</p>}
             </div>
           </div>
        ))}
      </div>

      {/* --- NOVO RODAPÉ DE AÇÕES (Amazon + Subir) --- */}
      <div style={{
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        gap: '15px', 
        marginTop: '60px', 
        marginBottom: '20px', 
        flexWrap: 'wrap' // Impede que os botões esmaguem um ao outro no celular
      }}>
        {livro.linkAmazon && (
             <a href={livro.linkAmazon} target="_blank" rel="noopener noreferrer" className="btn-amazon" style={{width: 'auto', padding: '12px 24px', margin: 0}}>
               Comprar Livro 🛒
             </a>
        )}
        
        <button onClick={scrollToTop} style={{
          background: '#f1f2f6', 
          color: '#2c3e50', 
          border: '1px solid #ced6e0', 
          borderRadius: '4px', 
          padding: '12px 24px', 
          fontSize: '1rem', 
          fontWeight: 'bold', 
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
          transition: '0.2s'
        }}>
          ↑ Subir
        </button>
      </div>

      {/* --- LIGHTBOX DE VISUALIZAÇÃO --- */}
      {imgExpandida && (
        <div className="lightbox" onClick={() => setImgExpandida(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            
            {isVideo(imgExpandida.url) ? (
               <video 
                 src={imgExpandida.url} 
                 width="100%" 
                 autoPlay 
                 loop 
                 controls 
                 playsInline 
                 style={{maxHeight: '80vh', backgroundColor: '#000'}} 
               />
            ) : (
               <img src={imgExpandida.url} alt="Visualização" />
            )}

            <button className="btn-close-lightbox" onClick={() => setImgExpandida(null)}>×</button>
          </div>
        </div>
      )}
    </Layout>
  );
}