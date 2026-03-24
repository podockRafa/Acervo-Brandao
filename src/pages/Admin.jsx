import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth, storage } from '../firebase'; // <-- storage adicionado aqui
import { collection, getDocs, query, orderBy, addDoc, deleteDoc, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // <-- Funções do Storage
import { onAuthStateChanged } from 'firebase/auth';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Dashboard from './Dashboard';

// Estilos inline
const inputStyle = { padding: '12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15, width: '100%', boxSizing: 'border-box', color: '#333', background: 'white', outline: 'none' };
const labelStyle = { fontSize: 12, fontWeight: 'bold', color: '#666', marginBottom: 5, display: 'block' };
const btnUploadStyle = { padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 14, transition: '0.2s' };
const btnSaveStyle = { padding: '14px', background: '#27ae60', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 16, marginTop: 10 };

// --- COMPONENTE AUXILIAR PARA O PAINEL ---
const isVideo = (url) => url && url.toLowerCase().includes('.mp4');

const MediaPreview = ({ src, style }) => {
  if (!src) return null;
  if (isVideo(src)) {
    return <video src={src} style={{ ...style, backgroundColor: '#000' }} autoPlay loop muted playsInline />;
  }
  return <img src={src} style={style} alt="Prévia" />;
};
// -----------------------------------------------------------

export default function Admin() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [acao, setAcao] = useState(''); 

  const [listaSeries, setListaSeries] = useState([]);
  const [listaLivros, setListaLivros] = useState([]);
  const [listaVendas, setListaVendas] = useState([]);

  // Estado de Upload do PDF (Para mostrar "Carregando...")
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);

  // Estados de Criação
  const [tempSerie, setTempSerie] = useState({ nome: '', capa: '', linkAmazon: '' });
  const [tempLivro, setTempLivro] = useState({ 
    titulo: '', serieNome: '', volume: '', categoria: '', 
    capa: '', linkAmazon: '', linkUiclap: '', linkAsaas: '', 
    precoFisico: '', precoDigital: '', arquivoPdf: '' 
  });
  const [tempConteudo, setTempConteudo] = useState({ serieFiltrada: '', livroId: '', url: '', titulo: '', legenda: '' });

  // Estados de Edição
  const [editTipo, setEditTipo] = useState(''); 
  const [editId, setEditId] = useState('');
  const [editDados, setEditDados] = useState({});
  const [editFilterSerie, setEditFilterSerie] = useState(''); 

  // Estados de Deleção
  const [delSerieId, setDelSerieId] = useState('');
  const [delFilterSerie, setDelFilterSerie] = useState('');
  const [delLivroId, setDelLivroId] = useState('');
  const [delPhotoSerie, setDelPhotoSerie] = useState('');
  const [delPhotoBookId, setDelPhotoBookId] = useState('');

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
    const snapV = await getDocs(collection(db, "vendas"));
    setListaVendas(snapV.docs.map(d => ({id: d.id, ...d.data()})));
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

  // --- NOVA FUNÇÃO: UPLOAD DE PDF PARA O FIREBASE STORAGE ---
  const handleUploadPdf = async (e, callbackSetUrl) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      return alert('Formato inválido. Por favor, selecione um arquivo PDF.');
    }

    setIsUploadingPdf(true);
    try {
      // Cria uma pasta "pdfs" e nomeia o arquivo com a data para não sobrescrever
      const arquivoRef = ref(storage, `pdfs/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(arquivoRef, file);
      const urlPublica = await getDownloadURL(snapshot.ref);
      
      callbackSetUrl(urlPublica);
      alert('PDF enviado com sucesso!');
    } catch (error) {
      console.error("Erro no upload do PDF:", error);
      alert('Erro ao enviar o PDF. Verifique as regras do Firebase Storage.');
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const criarSerie = async () => {
    if(!tempSerie.nome || !tempSerie.capa) return alert("Preencha tudo!");
    await addDoc(collection(db, "series"), tempSerie);
    alert("Série criada!");
    setTempSerie({ nome: '', capa: '', linkAmazon: '' }); carregarDados();
  };

  const criarLivro = async () => {
    if(!tempLivro.titulo || !tempLivro.serieNome || !tempLivro.capa) return alert("Preencha Título, Série e Capa!");
    
    await addDoc(collection(db, "livros"), { 
      ...tempLivro, 
      imagensReais: [], 
      acessos: 0, 
      criadoEm: new Date() 
    });
    
    alert("Livro criado com sucesso!");
    setTempLivro({ titulo: '', serieNome: '', volume: '', categoria: '', capa: '', linkAmazon: '', linkUiclap: '', linkAsaas: '', precoFisico: '', precoDigital: '', arquivoPdf: '' }); 
    carregarDados();
  };

  const adicionarConteudo = async () => {
    if(!tempConteudo.livroId || !tempConteudo.url) return alert("Selecione o livro e suba a foto!");
    const livroRef = doc(db, "livros", tempConteudo.livroId);
    await updateDoc(livroRef, { imagensReais: arrayUnion({ url: tempConteudo.url, titulo: tempConteudo.titulo || "", legenda: tempConteudo.legenda || "" }) });
    alert("Conteúdo adicionado!");
    setTempConteudo(prev => ({ ...prev, url: '', titulo: '', legenda: '' }));
  };

  const prepararEdicao = (tipo, item) => {
    setEditTipo(tipo);
    setEditId(item.id);
    setEditDados(JSON.parse(JSON.stringify(item)));
  };

  const atualizarFotoLocal = (index, campo, valor) => {
    const novasFotos = [...editDados.imagensReais];
    novasFotos[index][campo] = valor;
    setEditDados({ ...editDados, imagensReais: novasFotos });
  };

  const salvarEdicao = async () => {
    if(!editId) return;
    try {
      if(editTipo === 'serie') {
        const docRef = doc(db, "series", editId);
        await updateDoc(docRef, { capa: editDados.capa, linkAmazon: editDados.linkAmazon || "" });
      } else {
        const docRef = doc(db, "livros", editId);
        await updateDoc(docRef, { 
          titulo: editDados.titulo || "",
          serieNome: editDados.serieNome || "",
          volume: editDados.volume || "",
          categoria: editDados.categoria || "",
          capa: editDados.capa || "",
          linkAmazon: editDados.linkAmazon || "",
          linkUiclap: editDados.linkUiclap || "",
          linkAsaas: editDados.linkAsaas || "",
          precoFisico: editDados.precoFisico || "",
          precoDigital: editDados.precoDigital || "",
          arquivoPdf: editDados.arquivoPdf || "",
          imagensReais: editDados.imagensReais || [] 
        });
      }
      alert("Alterações salvas com sucesso!");
      setEditId(''); setEditDados({}); carregarDados();
    } catch (e) {
      alert("Erro ao salvar edição.");
      console.error(e);
    }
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

  const deletarFoto = async (livroId, fotoItem) => {
    if(window.confirm("🗑️ Apagar esta foto?")) {
      try {
        const livroRef = doc(db, "livros", livroId);
        await updateDoc(livroRef, { imagensReais: arrayRemove(fotoItem) });
        alert("Foto removida!");
        carregarDados();
      } catch (e) { alert("Erro ao remover foto."); console.error(e); }
    }
  };

  if (!user) return null;
  const serieParaDeletar = listaSeries.find(s => s.id === delSerieId);
  const livroParaDeletar = listaLivros.find(l => l.id === delLivroId);
  const livroParaDeletarFotos = listaLivros.find(l => l.id === delPhotoBookId);

  return (
    <div style={{minHeight: '100vh', width: '100vw', background: '#f4f6f8', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxSizing: 'border-box', position:'absolute', top:0, left:0}}>
      
      {/* CABEÇALHO GERAL */}
      <div style={{width: '100%', maxWidth: 1200, display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 20}}>
        <h1 style={{margin:0, fontSize: '1.8rem', color: '#2c3e50'}}>Gestor do Acervo</h1>
        <button onClick={() => auth.signOut()} className="btn-delete" style={{fontSize: '0.9rem'}}>Sair</button>
      </div>

      {/* CONTAINER DUPLO (LADO A LADO) */}
      <div style={{ display: 'flex', width: '100%', maxWidth: 1200, gap: 30, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        
        {/* ==========================================
            COLUNA ESQUERDA: FERRAMENTAS DO GESTOR
        ============================================= */}
        <div className="admin-panel" style={{flex: 1, minWidth: 400, background:'white', padding:40, borderRadius:12, boxShadow:'0 10px 30px rgba(0,0,0,0.08)'}}>
          <label style={{fontSize: '1.2rem', fontWeight:'bold', display:'block', marginBottom:20, color:'#333'}}>O que você deseja fazer hoje?</label>
          <select value={acao} onChange={(e) => setAcao(e.target.value)} style={{...inputStyle, padding: 15, fontSize: 16, background:'#f8f9fa', border:'2px solid #e9ecef', color: '#333', textAlign: 'left', fontWeight: 'bold'}}>
            <option value="" style={{color:'#333', background:'white'}}>Selecione uma opção...</option>
            <option value="nova_serie" style={{color:'#333', background:'white'}}>➕ Criar Nova Série</option>
            <option value="novo_livro" style={{color:'#333', background:'white'}}>📘 Criar Novo Livro</option>
            <option value="add_conteudo" style={{color:'#333', background:'white'}}>📸 Adicionar Foto/Conteúdo</option>
            <option value="editar" style={{color:'#333', background:'white'}}>✏️ Editar Item Existente</option>
            <option value="gerenciar_excluir" style={{color:'#c0392b', background:'white'}}>🗑️ Gerenciar / Excluir</option>
          </select>
          <hr style={{margin:'30px 0', border:'0', borderTop:'1px solid #eee'}}/>
          
          <div style={{textAlign: 'left'}}>
            
            {/* --- NOVA SÉRIE --- */}
            {acao === 'nova_serie' && (
              <div className="fade-in">
                <h3 style={{textAlign:'center', marginBottom: 20}}>Nova Série</h3>
                <div style={{display:'grid', gap:10}}>
                  <input placeholder="Nome da Série" value={tempSerie.nome} onChange={e => setTempSerie({...tempSerie, nome: e.target.value})} style={inputStyle} />
                  <input placeholder="Link da Amazon" value={tempSerie.linkAmazon} onChange={e => setTempSerie({...tempSerie, linkAmazon: e.target.value})} style={inputStyle} />
                </div>
                <div style={{marginTop:15, textAlign:'center'}}><button onClick={() => abrirUpload(url => setTempSerie({...tempSerie, capa: url}))} style={{...btnUploadStyle, width:'100%'}}>{tempSerie.capa ? 'Capa OK ✅' : 'Upload Capa da Série 📤'}</button></div>
                {tempSerie.capa && <img src={tempSerie.capa} height="100" style={{marginTop:15, display:'block', margin:'15px auto', borderRadius: 8}} />}
                <button onClick={criarSerie} style={{...btnSaveStyle, marginTop:20, width:'100%'}}>Salvar Série</button>
              </div>
            )}

            {/* --- NOVO LIVRO --- */}
            {acao === 'novo_livro' && (
              <div className="fade-in">
                <h3 style={{textAlign:'center', marginBottom: 20}}>Novo Livro</h3>
                <div style={{display:'grid', gridTemplateColumns: '1fr 1fr', gap:15}}>
                  <input placeholder="Título do Livro *" value={tempLivro.titulo} onChange={e => setTempLivro({...tempLivro, titulo: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                  <select value={tempLivro.serieNome} onChange={e => setTempLivro({...tempLivro, serieNome: e.target.value})} style={inputStyle}>
                    <option value="">Série do Livro *</option>
                    {listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}
                  </select>
                  <input placeholder="Volume (ex: 1)" value={tempLivro.volume} onChange={e => setTempLivro({...tempLivro, volume: e.target.value})} style={inputStyle} />
                  <input placeholder="Categoria (ex: Infantil)" value={tempLivro.categoria} onChange={e => setTempLivro({...tempLivro, categoria: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                  <input placeholder="Preço Físico (ex: 29,90)" value={tempLivro.precoFisico} onChange={e => setTempLivro({...tempLivro, precoFisico: e.target.value})} style={inputStyle} />
                  <input placeholder="Preço Digital (ex: 9,90)" value={tempLivro.precoDigital} onChange={e => setTempLivro({...tempLivro, precoDigital: e.target.value})} style={inputStyle} />
                  <input placeholder="Link Amazon (KDP Internacional)" value={tempLivro.linkAmazon} onChange={e => setTempLivro({...tempLivro, linkAmazon: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                  <input placeholder="Link UICLAP (Físico BR)" value={tempLivro.linkUiclap} onChange={e => setTempLivro({...tempLivro, linkUiclap: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                  
                  {/* --- CAMPO DE UPLOAD DE PDF --- */}
                  <div style={{gridColumn: '1 / -1', background: '#f8f9fa', padding: 15, borderRadius: 8, border: '1px dashed #ccc'}}>
                    <label style={labelStyle}>Upload do Arquivo PDF (Para venda digital)</label>
                    <div style={{display: 'flex', gap: 10, alignItems: 'center', marginTop: 8}}>
                      <input type="file" accept="application/pdf" onChange={(e) => handleUploadPdf(e, (url) => setTempLivro({...tempLivro, arquivoPdf: url}))} disabled={isUploadingPdf} style={{ flex: 1, fontSize: 14 }} />
                    </div>
                    {isUploadingPdf && <p style={{fontSize: 12, color: '#3498db', fontWeight: 'bold', margin: '10px 0 0 0'}}>⏳ Enviando PDF para a nuvem... aguarde.</p>}
                    {tempLivro.arquivoPdf && !isUploadingPdf && <p style={{fontSize: 12, color: '#27ae60', fontWeight: 'bold', margin: '10px 0 0 0'}}>✅ PDF Anexado com Sucesso!</p>}
                  </div>
                </div>
                
                <div style={{marginTop:15, textAlign:'center'}}><button onClick={() => abrirUpload(url => setTempLivro({...tempLivro, capa: url}))} style={{...btnUploadStyle, width:'100%'}}>{tempLivro.capa ? 'Capa OK ✅' : 'Upload Capa do Livro 📤'}</button></div>
                {tempLivro.capa && <img src={tempLivro.capa} height="100" style={{marginTop:15, display:'block', margin:'15px auto', borderRadius: 8}} />}
                <button onClick={criarLivro} style={{...btnSaveStyle, marginTop:20, width:'100%'}}>Salvar Livro</button>
              </div>
            )}

            {/* --- ADICIONAR CONTEÚDO --- */}
            {acao === 'add_conteudo' && (
              <div className="fade-in">
                <h3 style={{textAlign:'center', marginBottom: 20}}>Adicionar Conteúdo</h3>
                <label style={labelStyle}>1. Filtrar por Série</label>
                <select value={tempConteudo.serieFiltrada} onChange={e => setTempConteudo({...tempConteudo, serieFiltrada: e.target.value, livroId: ''})} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione a Série...</option>{listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}</select>
                {tempConteudo.serieFiltrada && (<><label style={labelStyle}>2. Selecione o Livro</label><select value={tempConteudo.livroId} onChange={e => setTempConteudo({...tempConteudo, livroId: e.target.value})} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione o Livro...</option>{listaLivros.filter(l => l.serieNome === tempConteudo.serieFiltrada).map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}</select></>)}
                {tempConteudo.livroId && (
                  <div style={{background:'#f9f9f9', padding: 20, borderRadius: 8, border:'1px dashed #ccc', marginTop: 10}}>
                    <div style={{display:'flex', flexDirection: 'column', gap: 15}}>
                      <button onClick={() => abrirUpload(url => setTempConteudo({...tempConteudo, url: url}))} style={{...btnUploadStyle, width:'100%'}}>{tempConteudo.url ? 'Foto Carregada! (Trocar)' : '📸 Subir Foto/Vídeo'}</button>
                      {tempConteudo.url && <MediaPreview src={tempConteudo.url} style={{width:'100%', maxHeight: 200, objectFit:'contain', borderRadius:4}} />}
                      <input placeholder="Título (Opcional - ex: A - Astronauta)" value={tempConteudo.titulo} onChange={e => setTempConteudo({...tempConteudo, titulo: e.target.value})} style={inputStyle} />
                      <textarea placeholder="Legenda (ex: O primeiro homem na lua...)" value={tempConteudo.legenda} onChange={e => setTempConteudo({...tempConteudo, legenda: e.target.value})} style={{...inputStyle, height: 80}} />
                      <button onClick={adicionarConteudo} style={{...btnSaveStyle, width:'100%'}}>Salvar Conteúdo</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --- EDITAR --- */}
            {acao === 'editar' && (
              <div className="fade-in">
                <h3 style={{textAlign:'center', marginBottom: 20}}>Editar Item</h3>
                {!editId ? (
                  <div style={{display:'flex', gap:20, flexDirection:'column'}}>
                    <div style={{padding: 15, border: '1px solid #ddd', borderRadius:8}}>
                      <label style={labelStyle}>Editar uma SÉRIE</label>
                      <select onChange={(e) => { const s = listaSeries.find(x => x.id === e.target.value); if(s) prepararEdicao('serie', s); }} style={inputStyle}>
                        <option value="">Selecione a série...</option>
                        {listaSeries.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
                      </select>
                    </div>
                    <div style={{padding: 15, border: '1px solid #ddd', borderRadius:8}}>
                      <label style={{...labelStyle, color: '#2c3e50', fontSize: 14}}>Editar um LIVRO (Filtro)</label>
                      <label style={{fontSize:12, color:'#666', marginTop:5, display:'block'}}>1. Primeiro, escolha a Série:</label>
                      <select value={editFilterSerie} onChange={(e) => setEditFilterSerie(e.target.value)} style={{...inputStyle, marginBottom: 10, background: '#f0f8ff'}}>
                        <option value="">Filtrar por Série...</option>
                        {listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}
                      </select>
                      {editFilterSerie && (
                        <div className="fade-in">
                          <label style={{fontSize:12, color:'#666', marginTop:5, display:'block'}}>2. Agora, selecione o Livro:</label>
                          <select onChange={(e) => { const l = listaLivros.find(x => x.id === e.target.value); if(l) prepararEdicao('livro', l); }} style={inputStyle}>
                            <option value="">Selecione o livro...</option>
                            {listaLivros.filter(l => l.serieNome === editFilterSerie).map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div style={{background:'#f9f9f9', padding:20, borderRadius:8}}>
                     <button onClick={() => {setEditId(''); setEditDados({});}} style={{float:'right', fontSize:12, padding:'5px 10px', background:'#999', border:'none', borderRadius:4, color:'white', cursor:'pointer'}}>Cancelar</button>
                     <h4 style={{marginTop:0}}>Editando: {editTipo === 'serie' ? editDados.nome : editDados.titulo}</h4>
                     <div style={{display:'flex', flexDirection:'column', gap:15}}>
                       {editTipo === 'serie' ? (
                         <>
                           <input value={editDados.nome} disabled style={{...inputStyle, background:'#e9ecef', color:'#777', cursor:'not-allowed'}} />
                           <input placeholder="Link Amazon" value={editDados.linkAmazon || ''} onChange={e => setEditDados({...editDados, linkAmazon: e.target.value})} style={inputStyle} />
                         </>
                       ) : (
                         <>
                           <div style={{display:'grid', gridTemplateColumns: '1fr 1fr', gap:15}}>
                             <input placeholder="Título" value={editDados.titulo || ''} onChange={e => setEditDados({...editDados, titulo: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                             <select value={editDados.serieNome || ''} onChange={e => setEditDados({...editDados, serieNome: e.target.value})} style={inputStyle}>
                               <option value="">Série...</option>
                               {listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}
                             </select>
                             <input placeholder="Volume" value={editDados.volume || ''} onChange={e => setEditDados({...editDados, volume: e.target.value})} style={inputStyle} />
                             <input placeholder="Categoria" value={editDados.categoria || ''} onChange={e => setEditDados({...editDados, categoria: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                             <input placeholder="Preço Físico" value={editDados.precoFisico || ''} onChange={e => setEditDados({...editDados, precoFisico: e.target.value})} style={inputStyle} />
                             <input placeholder="Preço Digital" value={editDados.precoDigital || ''} onChange={e => setEditDados({...editDados, precoDigital: e.target.value})} style={inputStyle} />
                             <input placeholder="Link Amazon" value={editDados.linkAmazon || ''} onChange={e => setEditDados({...editDados, linkAmazon: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                             <input placeholder="Link UICLAP" value={editDados.linkUiclap || ''} onChange={e => setEditDados({...editDados, linkUiclap: e.target.value})} style={{...inputStyle, gridColumn: '1 / -1'}} />
                             
                             {/* --- CAMPO DE UPLOAD DE PDF NA EDIÇÃO --- */}
                             <div style={{gridColumn: '1 / -1', background: '#f8f9fa', padding: 15, borderRadius: 8, border: '1px dashed #ccc'}}>
                               <label style={labelStyle}>Atualizar Arquivo PDF</label>
                               <div style={{display: 'flex', gap: 10, alignItems: 'center', marginTop: 8}}>
                                 <input type="file" accept="application/pdf" onChange={(e) => handleUploadPdf(e, (url) => setEditDados({...editDados, arquivoPdf: url}))} disabled={isUploadingPdf} style={{ flex: 1, fontSize: 14 }} />
                               </div>
                               {isUploadingPdf && <p style={{fontSize: 12, color: '#3498db', fontWeight: 'bold', margin: '10px 0 0 0'}}>⏳ Enviando PDF para a nuvem...</p>}
                               {editDados.arquivoPdf && !isUploadingPdf && (
                                 <div style={{marginTop: 10}}>
                                   <p style={{fontSize: 12, color: '#27ae60', fontWeight: 'bold', margin: '0 0 5px 0'}}>✅ Arquivo Atual: Registrado</p>
                                   <a href={editDados.arquivoPdf} target="_blank" rel="noopener noreferrer" style={{fontSize: 12, color: '#3498db'}}>Testar Arquivo Atual</a>
                                 </div>
                               )}
                             </div>
                           </div>
                           
                           <button onClick={() => abrirUpload(url => setEditDados({...editDados, capa: url}))} style={{...btnUploadStyle, width:'100%'}}>Trocar Capa 📸</button>
                           {editDados.capa && <img src={editDados.capa} height="100" style={{borderRadius:4, margin:'10px auto', display:'block'}} />}

                           {/* EDITAR FOTOS */}
                           {editDados.imagensReais && editDados.imagensReais.length > 0 && (
                              <div style={{marginTop: 20, borderTop:'1px solid #ddd', paddingTop: 20}}>
                                  <label style={labelStyle}>Editar Legendas/Títulos das Fotos:</label>
                                  {editDados.imagensReais.map((img, index) => (
                                      <div key={index} style={{display:'flex', gap:10, marginBottom:15, borderBottom:'1px dashed #eee', paddingBottom:15}}>
                                          <MediaPreview src={img.url} style={{width: 60, height: 60, objectFit:'cover', borderRadius:4}} />
                                          <div style={{flex:1}}>
                                              <input placeholder="Título (Opcional)" value={img.titulo || ''} onChange={(e) => atualizarFotoLocal(index, 'titulo', e.target.value)} style={{...inputStyle, padding:8, marginBottom: 5}} />
                                              <textarea placeholder="Legenda" value={img.legenda || ''} onChange={(e) => atualizarFotoLocal(index, 'legenda', e.target.value)} style={{...inputStyle, padding:8, height: 60, resize: 'vertical'}} />
                                          </div>
                                      </div>
                                  ))}
                              </div>
                           )}
                         </>
                       )}
                       <button onClick={salvarEdicao} style={{...btnSaveStyle, width:'100%'}}>💾 Salvar Alterações</button>
                     </div>
                  </div>
                )}
              </div>
            )}

            {/* --- EXCLUIR --- */}
            {acao === 'gerenciar_excluir' && (
              <div className="fade-in">
                <h3 style={{color:'#c0392b', textAlign:'center'}}>Zona de Perigo</h3>
                <div style={{border:'1px solid #ffcccc', background:'#fff5f5', padding:20, borderRadius:8, marginBottom: 20}}>
                  <h4 style={{marginTop:0}}>Excluir Série</h4>
                  <select value={delSerieId} onChange={e => setDelSerieId(e.target.value)} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione a série...</option>{listaSeries.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}</select>
                  {serieParaDeletar && (<div style={{textAlign:'center'}}><img src={serieParaDeletar.capa} height="80" style={{borderRadius:4, display:'block', margin:'0 auto 10px'}}/><strong>{serieParaDeletar.nome}</strong><br/><button onClick={() => deletarItem('series', delSerieId, serieParaDeletar.nome)} className="btn-delete" style={{marginTop:10}}>Confirmar Exclusão</button></div>)}
                </div>

                <div style={{border:'1px solid #ffcccc', background:'#fff5f5', padding:20, borderRadius:8, marginBottom: 20}}>
                  <h4 style={{marginTop:0}}>Excluir Livro</h4>
                  <label style={labelStyle}>1. Filtar por Série</label>
                  <select value={delFilterSerie} onChange={e => { setDelFilterSerie(e.target.value); setDelLivroId(''); }} style={{...inputStyle, marginBottom: 10}}><option value="">Selecione a série...</option>{listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}</select>
                  {delFilterSerie && (<><label style={labelStyle}>2. Selecione o Livro</label><select value={delLivroId} onChange={e => setDelLivroId(e.target.value)} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione o livro...</option>{listaLivros.filter(l => l.serieNome === delFilterSerie).map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}</select></>)}
                  {livroParaDeletar && (<div style={{textAlign:'center'}}><img src={livroParaDeletar.capa} height="80" style={{borderRadius:4, display:'block', margin:'0 auto 10px'}}/><strong>{livroParaDeletar.titulo}</strong><br/><button onClick={() => deletarItem('livros', delLivroId, livroParaDeletar.titulo)} className="btn-delete" style={{marginTop:10}}>Confirmar Exclusão</button></div>)}
                </div>

                <div style={{border:'1px solid #e1e1e1', background:'#fff', padding:20, borderRadius:8}}>
                  <h4 style={{marginTop:0, color: '#333'}}>🗑️ Excluir Foto Específica</h4>
                  <label style={labelStyle}>1. Filtrar por Série</label>
                  <select value={delPhotoSerie} onChange={e => { setDelPhotoSerie(e.target.value); setDelPhotoBookId(''); }} style={{...inputStyle, marginBottom: 10}}><option value="">Selecione a série...</option>{listaSeries.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}</select>
                  
                  {delPhotoSerie && (
                    <>
                    <label style={labelStyle}>2. Selecione o Livro</label>
                    <select value={delPhotoBookId} onChange={e => setDelPhotoBookId(e.target.value)} style={{...inputStyle, marginBottom: 15}}><option value="">Selecione o livro...</option>{listaLivros.filter(l => l.serieNome === delPhotoSerie).map(l => <option key={l.id} value={l.id}>{l.titulo}</option>)}</select>
                    </>
                  )}

                  {livroParaDeletarFotos && (
                     <div style={{marginTop: 15}}>
                       <p style={{fontSize:13, color:'#666'}}>Selecione a foto para apagar:</p>
                       <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(80px, 1fr))', gap:10}}>
                         {livroParaDeletarFotos.imagensReais && livroParaDeletarFotos.imagensReais.map((img, idx) => (
                           <div key={idx} style={{position:'relative'}}>
                              <MediaPreview src={img.url} style={{width:'100%', borderRadius:4, border:'1px solid #ddd'}} />
                              <button onClick={() => deletarFoto(livroParaDeletarFotos.id, img)} style={{position:'absolute', top:0, right:0, background:'red', color:'white', border:'none', width:24, height:24, cursor:'pointer', fontWeight:'bold', borderRadius:'0 4px 0 4px'}}>×</button>
                           </div>
                         ))}
                       </div>
                       {(!livroParaDeletarFotos.imagensReais || livroParaDeletarFotos.imagensReais.length === 0) && <small>Este livro não tem fotos.</small>}
                     </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ==========================================
            COLUNA DIREITA: DASHBOARD DE VENDAS
        ============================================= */}
        <Dashboard listaVendas={listaVendas} listaLivros={listaLivros} />

      </div>
    </div>
  );
}