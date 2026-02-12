// src/App.jsx
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams, Link } from 'react-router-dom';
import { db, auth } from './firebase'; 
import { collection, getDocs, query, orderBy, addDoc, deleteDoc, doc, updateDoc, arrayUnion, where } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import './App.css';

// --- LAYOUT ---
function Layout({ children }) {
  const navigate = useNavigate();
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand" onClick={() => navigate('/')}>
          Acervo <span>Brandão</span>
        </div>
        <nav>
          <ul className="nav-links">
            <li className="nav-item" onClick={() => navigate('/')}>Início</li>
            <li className="nav-item" onClick={() => navigate('/')}>Séries</li> 
          </ul>
        </nav>
        <Link to="/login-admin" className="admin-link">Gestão (Restrita)</Link>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

// --- HOME ---
function Home() {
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
      <h1 className="page-title">Coleções</h1>
      <p className="page-subtitle">Selecione uma série para ver os livros disponíveis.</p>
      
      <div className="grid-cards">
        {listaSeries.length === 0 && <p style={{color:'#999'}}>Nenhuma série cadastrada.</p>}
        {listaSeries.map(serie => (
          <div key={serie.id} className="card" onClick={() => navigate(`/serie/${encodeURIComponent(serie.nome)}`)}>
            <div className="card-img-wrapper"><img src={serie.capa} alt={serie.nome} /></div>
            <h3 className="card-title">{serie.nome}</h3>
            <div className="card-meta">Ver coleção →</div>
          </div>
        ))}
      </div>
    </Layout>
  );
}

// --- PÁGINA DA SÉRIE ---
function PaginaSerie() {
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

  return (
    <Layout>
      <button onClick={() => navigate('/')} className="btn-back">← Voltar para Coleções</button>
      <h1 className="page-title">{nomeSerie}</h1>
      <div className="grid-cards">
        {livros.length === 0 && <p>Nenhum livro cadastrado nesta série.</p>}
        {livros.map(livro => (
          <div key={livro.id} className="card" onClick={() => navigate(`/livro/${livro.id}`)}>
            <div className="card-img-wrapper"><img src={livro.capa} alt={livro.titulo} /></div>
            <h3 className="card-title">{livro.titulo}</h3>
          </div>
        ))}
      </div>
    </Layout>
  );
}

// --- DETALHE DO LIVRO ---
function DetalheLivro() {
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
                return nomeA.localeCompare(nomeB);
             });
          }
          setLivro(dados);
        }
    }
    fetchUnico();
  }, [id]);

  if (!livro) return <Layout>Carregando...</Layout>;

  return (
    <Layout>
      <button onClick={() => navigate(`/serie/${encodeURIComponent(livro.serieNome)}`)} className="btn-back">
        ← Voltar para {livro.serieNome}
      </button>
      <div style={{textAlign: 'center', marginBottom: 60}}>
        <h1 className="page-title">{livro.titulo}</h1>
        <p className="page-subtitle">Referências visuais</p>
      </div>

      <div className="galeria-grid">
        {livro.imagensReais?.map((item, i) => (
           <div key={i} className="img-item" onClick={() => setImgExpandida(item)}>
             <img src={item.url} loading="lazy" style={{cursor: 'zoom-in'}} />
             {item.titulo && <strong style={{display:'block', marginTop: 5, fontSize:'0.9rem'}}>{item.titulo}</strong>}
           </div>
        ))}
      </div>

      {imgExpandida && (
        <div className="lightbox" onClick={() => setImgExpandida(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={imgExpandida.url} alt="Visualização" />
            {(imgExpandida.titulo || imgExpandida.legenda) && (
              <div className="lightbox-caption">
                {imgExpandida.titulo && <h3 style={{margin:'0 0 5px 0', color:'#ffcc00'}}>{imgExpandida.titulo}</h3>}
                {imgExpandida.legenda && <span>{imgExpandida.legenda}</span>}
              </div>
            )}
            <button className="btn-close-lightbox" onClick={() => setImgExpandida(null)}>×</button>
          </div>
        </div>
      )}
    </Layout>
  );
}

// --- LOGIN ---
function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const navigate = useNavigate();
  const handleLogin = async (e) => { e.preventDefault(); try { await signInWithEmailAndPassword(auth, email, senha); navigate('/gestao-acervo'); } catch (error) { alert("Erro no login"); } };

  return (
    <div style={{display:'flex', justifyContent:'center', alignItems:'center', width:'100vw', height:'100vh', background:'#f5f5f5', position:'absolute', top:0, left:0}}>
      <div style={{background:'white', padding: 40, borderRadius: 10, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '90%', maxWidth: 400, textAlign:'center'}}>
        <h2 style={{marginTop:0, color:'#333'}}>Admin Acervo</h2>
        <form onSubmit={handleLogin} style={{display:'flex', flexDirection:'column', gap: 15}}>
          <input type="email" placeholder="Email" onChange={e=>setEmail(e.target.value)} style={inputStyle} />
          <input type="password" placeholder="Senha" onChange={e=>setSenha(e.target.value)} style={inputStyle} />
          <button type="submit" className="btn-primary" style={{...btnSaveStyle, width:'100%'}}>Entrar</button>
        </form>
      </div>
    </div>
  );
}

// --- ADMIN ---
function Admin() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [acao, setAcao] = useState(''); 

  const [listaSeries, setListaSeries] = useState([]);
  const [listaLivros, setListaLivros] = useState([]);

  const [tempSerie, setTempSerie] = useState({ nome: '', capa: '' });
  const [tempLivro, setTempLivro] = useState({ titulo: '', serie: '', capa: '' });
  const [tempConteudo, setTempConteudo] = useState({ serieFiltrada: '', livroId: '', url: '', titulo: '', legenda: '' });

  const [delSerieId, setDelSerieId] = useState('');
  const [delFilterSerie, setDelFilterSerie] = useState('');
  const [delLivroId, setDelLivroId] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => { if(!u) navigate('/login-admin'); setUser(u); });
    carregarDados();
    return () => unsub();
  }, []);

  const carregarDados = async () => {
    const snapS = await getDocs(query(collection(db, "series"), orderBy("nome")));
    setListaSeries(snapS.docs.map(d => ({id: d.id, ...d.data()})));
    const snapL = await getDocs(query(collection(db, "livros"), orderBy("titulo")));
    setListaLivros(snapL.docs.map(d => ({id: d.id, ...d.data()})));
  };

  const abrirUpload = (callbackSetUrl) => {
    const widget = window.cloudinary.createUploadWidget({
      cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME, 
      uploadPreset: import.meta.env.VITE_CLOUDINARY_PRESET,
      sources: ['local', 'url'], multiple: false 
    }, (error, result) => {
      if (!error && result && result.event === "success") {
        callbackSetUrl(result.info.secure_url);
      }
    });
    widget.open();
  };

  const criarSerie = async () => {
    if(!tempSerie.nome || !tempSerie.capa) return alert("Preencha tudo!");
    await addDoc(collection(db, "series"), tempSerie);
    alert("Série criada!");
    setTempSerie({ nome: '', capa: '' }); carregarDados();
  };

  const criarLivro = async () => {
    if(!tempLivro.titulo || !tempLivro.serie || !tempLivro.capa) return alert("Preencha tudo!");
    await addDoc(collection(db, "livros"), { titulo: tempLivro.titulo, serieNome: tempLivro.serie, capa: tempLivro.capa, imagensReais: [], criadoEm: new Date() });
    alert("Livro criado!");
    setTempLivro({ titulo: '', serie: '', capa: '' }); carregarDados();
  };

  const adicionarConteudo = async () => {
    if(!tempConteudo.livroId || !tempConteudo.url) return alert("Selecione o livro e suba a foto!");
    const livroRef = doc(db, "livros", tempConteudo.livroId);
    await updateDoc(livroRef, { imagensReais: arrayUnion({ url: tempConteudo.url, titulo: tempConteudo.titulo || "", legenda: tempConteudo.legenda || "" }) });
    alert("Conteúdo adicionado!");
    setTempConteudo(prev => ({ ...prev, url: '', titulo: '', legenda: '' }));
  };

  const deletarItem = async (colecao, id, nomeItem) => {
    if (window.confirm(`⚠️ TEM CERTEZA que deseja EXCLUIR "${nomeItem}"?\nIsso não pode ser desfeito.`)) {
      try {
        await deleteDoc(doc(db, colecao, id));
        alert("Excluído com sucesso.");
        setDelSerieId(''); setDelLivroId(''); carregarDados();
      } catch (error) { alert("Erro ao excluir."); console.error(error); }
    }
  };

  if (!user) return null;
  const serieParaDeletar = listaSeries.find(s => s.id === delSerieId);
  const livroParaDeletar = listaLivros.find(l => l.id === delLivroId);

  return (
    <div style={{minHeight: '100vh', width: '100vw', background: '#f4f6f8', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', position:'absolute', top:0, left:0}}>
      
      <div style={{width: '90%', maxWidth: 600, display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 20}}>
        <h1 style={{margin:0, fontSize: '1.5rem', color: '#2c3e50'}}>Gestor do Acervo</h1>
        <button onClick={() => auth.signOut()} className="btn-delete" style={{fontSize: '0.9rem'}}>Sair</button>
      </div>

      <div className="admin-panel" style={{background:'white', padding:40, borderRadius:12, boxShadow:'0 10px 30px rgba(0,0,0,0.08)', width: '90%', maxWidth: 600, textAlign: 'center'}}>
        
        <label style={{fontSize: '1.2rem', fontWeight:'bold', display:'block', marginBottom:20, color:'#333'}}>
          O que você deseja fazer hoje?
        </label>
        
        {/* CORREÇÃO DO ALINHAMENTO AQUI: textAlign: 'left' */}
        <select value={acao} onChange={(e) => setAcao(e.target.value)} style={{...inputStyle, padding: 15, fontSize: 16, background:'#f8f9fa', border:'2px solid #e9ecef', color: '#333', textAlign: 'left', fontWeight: 'bold'}}>
          <option value="" style={{color:'#333', background:'white'}}>Selecione uma opção...</option>
          <option value="nova_serie" style={{color:'#333', background:'white'}}>➕ Criar Nova Série</option>
          <option value="novo_livro" style={{color:'#333', background:'white'}}>📘 Criar Novo Livro</option>
          <option value="add_conteudo" style={{color:'#333', background:'white'}}>📸 Adicionar Foto/Conteúdo</option>
          <option value="gerenciar_excluir" style={{color:'#c0392b', background:'white'}}>🗑️ Gerenciar / Excluir</option>
        </select>
        
        <hr style={{margin:'30px 0', border:'0', borderTop:'1px solid #eee'}}/>

        <div style={{textAlign: 'left'}}>
          
          {acao === 'nova_serie' && (
            <div className="fade-in">
              <h3 style={{textAlign:'center', marginBottom: 20}}>Nova Série</h3>
              <input placeholder="Nome da Série" value={tempSerie.nome} onChange={e => setTempSerie({...tempSerie, nome: e.target.value})} style={inputStyle} />
              <div style={{marginTop:15, textAlign:'center'}}><button onClick={() => abrirUpload(url => setTempSerie({...tempSerie, capa: url}))} style={{...btnUploadStyle, width:'100%'}}>{tempSerie.capa ? 'Capa OK ✅' : 'Upload Capa da Série 📤'}</button></div>
              {tempSerie.capa && <img src={tempSerie.capa} height="100" style={{marginTop:15, display:'block', margin:'15px auto', borderRadius: 8}} />}
              <button onClick={criarSerie} style={{...btnSaveStyle, marginTop:20, width:'100%'}}>Salvar Série</button>
            </div>
          )}

          {acao === 'novo_livro' && (
            <div className="fade-in">
              <h3 style={{textAlign:'center', marginBottom: 20}}>Novo Livro</h3>
              <div style={{display:'grid', gap:15}}>
                <input placeholder="Título do Livro" value={tempLivro.titulo} onChange={e => setTempLivro({...tempLivro, titulo: e.target.value})} style={inputStyle} />
                <select value={tempLivro.serie} onChange={e => setTempLivro({...tempLivro, serie: e.target.value})} style={inputStyle}><option value="">Pertence a qual série?</option>{listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}</select>
              </div>
              <div style={{marginTop:15, textAlign:'center'}}><button onClick={() => abrirUpload(url => setTempLivro({...tempLivro, capa: url}))} style={{...btnUploadStyle, width:'100%'}}>{tempLivro.capa ? 'Capa OK ✅' : 'Upload Capa do Livro 📤'}</button></div>
              {tempLivro.capa && <img src={tempLivro.capa} height="100" style={{marginTop:15, display:'block', margin:'15px auto', borderRadius: 8}} />}
              <button onClick={criarLivro} style={{...btnSaveStyle, marginTop:20, width:'100%'}}>Salvar Livro</button>
            </div>
          )}

          {acao === 'add_conteudo' && (
            <div className="fade-in">
              <h3 style={{textAlign:'center', marginBottom: 20}}>Adicionar Conteúdo</h3>
              <label style={labelStyle}>1. Filtrar por Série</label>
              <select value={tempConteudo.serieFiltrada} onChange={e => setTempConteudo({...tempConteudo, serieFiltrada: e.target.value, livroId: ''})} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione a Série...</option>{listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}</select>
              {tempConteudo.serieFiltrada && (<><label style={labelStyle}>2. Selecione o Livro</label><select value={tempConteudo.livroId} onChange={e => setTempConteudo({...tempConteudo, livroId: e.target.value})} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione o Livro...</option>{listaLivros.filter(l => l.serieNome === tempConteudo.serieFiltrada).map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}</select></>)}
              {tempConteudo.livroId && (
                <div style={{background:'#f9f9f9', padding: 20, borderRadius: 8, border:'1px dashed #ccc', marginTop: 10}}>
                  <div style={{display:'flex', flexDirection: 'column', gap: 15}}>
                    <button onClick={() => abrirUpload(url => setTempConteudo({...tempConteudo, url: url}))} style={{...btnUploadStyle, width:'100%'}}>{tempConteudo.url ? 'Foto Carregada! (Trocar)' : '📸 Subir Foto'}</button>
                    {tempConteudo.url && <img src={tempConteudo.url} style={{width:'100%', maxHeight: 200, objectFit:'contain', borderRadius:4}} />}
                    <input placeholder="Título (Opcional - ex: A - Astronauta)" value={tempConteudo.titulo} onChange={e => setTempConteudo({...tempConteudo, titulo: e.target.value})} style={inputStyle} />
                    <textarea placeholder="Legenda (ex: O primeiro homem na lua...)" value={tempConteudo.legenda} onChange={e => setTempConteudo({...tempConteudo, legenda: e.target.value})} style={{...inputStyle, height: 80}} />
                    <button onClick={adicionarConteudo} style={{...btnSaveStyle, width:'100%'}}>Salvar Conteúdo</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {acao === 'gerenciar_excluir' && (
            <div className="fade-in">
              <h3 style={{color:'#c0392b', textAlign:'center'}}>Zona de Perigo</h3>
              <div style={{border:'1px solid #ffcccc', background:'#fff5f5', padding:20, borderRadius:8, marginBottom: 20}}>
                <h4 style={{marginTop:0}}>Excluir Série</h4>
                <select value={delSerieId} onChange={e => setDelSerieId(e.target.value)} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione a série...</option>{listaSeries.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}</select>
                {serieParaDeletar && (<div style={{textAlign:'center'}}><img src={serieParaDeletar.capa} height="80" style={{borderRadius:4, display:'block', margin:'0 auto 10px'}}/><strong>{serieParaDeletar.nome}</strong><br/><button onClick={() => deletarItem('series', delSerieId, serieParaDeletar.nome)} className="btn-delete" style={{marginTop:10}}>Confirmar Exclusão</button></div>)}
              </div>
              <div style={{border:'1px solid #ffcccc', background:'#fff5f5', padding:20, borderRadius:8}}>
                <h4 style={{marginTop:0}}>Excluir Livro</h4>
                <label style={labelStyle}>1. Filtar por Série</label>
                <select value={delFilterSerie} onChange={e => { setDelFilterSerie(e.target.value); setDelLivroId(''); }} style={{...inputStyle, marginBottom: 10}}><option value="">Selecione a série...</option>{listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}</select>
                {delFilterSerie && (<><label style={labelStyle}>2. Selecione o Livro</label><select value={delLivroId} onChange={e => setDelLivroId(e.target.value)} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione o livro...</option>{listaLivros.filter(l => l.serieNome === delFilterSerie).map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}</select></>)}
                {livroParaDeletar && (<div style={{textAlign:'center'}}><img src={livroParaDeletar.capa} height="80" style={{borderRadius:4, display:'block', margin:'0 auto 10px'}}/><strong>{livroParaDeletar.titulo}</strong><br/><button onClick={() => deletarItem('livros', delLivroId, livroParaDeletar.titulo)} className="btn-delete" style={{marginTop:10}}>Confirmar Exclusão</button></div>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = { padding: '12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15, width: '100%', boxSizing: 'border-box', color: '#333', background: 'white', outline: 'none' };
const labelStyle = { fontSize: 12, fontWeight: 'bold', color: '#666', marginBottom: 5, display: 'block' };
const btnUploadStyle = { padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 14, transition: '0.2s' };
const btnSaveStyle = { padding: '14px', background: '#27ae60', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 16, marginTop: 10 };

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/serie/:nomeSerie" element={<PaginaSerie />} />
        <Route path="/livro/:id" element={<DetalheLivro />} />
        <Route path="/login-admin" element={<Login />} />
        <Route path="/gestao-acervo" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}