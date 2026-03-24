import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import Layout from '../components/Layout';

export default function Sucesso() {
  const [status, setStatus] = useState("Procurando sua compra...");
  const [linkDownload, setLinkDownload] = useState(null);
  const [linkAsaas, setLinkAsaas] = useState(null);
  const [tituloLivro, setTituloLivro] = useState("");

  useEffect(() => {
    const pedidoId = sessionStorage.getItem("pedidoAtual");
    const linkPagamento = sessionStorage.getItem("linkPagamento");

    if (!pedidoId) {
      setStatus("Nenhuma compra em andamento encontrada nesta sessão. Se você já pagou, verifique seu e-mail!");
      return;
    }

    setLinkAsaas(linkPagamento);
    setStatus("Aguardando confirmação do pagamento...");

    const vendaRef = doc(db, "vendas", pedidoId);

    // 3. Conexão em tempo real (Com RASTREADORES)
    const cancelarEspiao = onSnapshot(vendaRef, async (snapshot) => {
      console.log("1. Espião chamou! O documento existe?", snapshot.exists());
      
      if (snapshot.exists()) {
        const venda = snapshot.data();
        console.log("2. Qual é o status da venda agora?", venda.status);

        if (venda.status === "PAGO") {
          setStatus("Pagamento Aprovado! 🎉 Buscando o arquivo...");
          console.log("3. Status é PAGO! Indo buscar o livro com ID:", venda.livroId);
          
          try {
            const livroRef = await getDoc(doc(db, "livros", venda.livroId));
            console.log("4. Livro encontrado no banco?", livroRef.exists());

            if (livroRef.exists()) {
              const dadosLivro = livroRef.data();
              console.log("5. Link do PDF cadastrado no livro:", dadosLivro.arquivoPdf);
              
              setTituloLivro(venda.livroTitulo);
              
              // Tenta pegar o arquivoPdf, se não tiver, tenta o linkAsaas como backup
              const linkFinal = dadosLivro.arquivoPdf || dadosLivro.linkAsaas;
              
              if (linkFinal) {
                setLinkDownload(linkFinal);
                sessionStorage.removeItem("pedidoAtual");
                sessionStorage.removeItem("linkPagamento");
              } else {
                setStatus("O pagamento foi aprovado, mas não achamos o link do arquivo no sistema.");
              }
            } else {
              console.log("ERRO: Documento do livro não existe.");
            }
          } catch (erroBusca) {
            console.error("Erro ao buscar o livro:", erroBusca);
          }
        }
      }
    }, (error) => {
      // SE O FIREBASE BLOQUEAR POR FALTA DE PERMISSÃO, CAI AQUI!
      console.error("ERRO FATAL NO ESPIÃO (Provável Regra de Segurança):", error);
      setStatus("Erro de permissão ao escutar o banco.");
    });

    return () => cancelarEspiao();
  }, []);

  // ... (O RETURN DA INTERFACE CONTINUA EXATAMENTE IGUAL AO QUE VOCÊ MANDOU) ...
  return (
    <Layout>
      <div style={{ textAlign: 'center', padding: '50px 20px', maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', marginBottom: '20px' }}>Status do Pedido</h1>
        
        <p style={{ fontSize: '1.2rem', color: '#555', marginBottom: '30px', fontWeight: 'bold' }}>{status}</p>

        {/* ESTADO 1: Ainda não pagou */}
        {!linkDownload && linkAsaas && (
          <div style={{ background: '#fff', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #ddd' }}>
            <p style={{ marginBottom: '20px', color: '#666' }}>
              Seu pedido foi gerado! Clique no botão abaixo para realizar o pagamento. Esta tela atualizará sozinha assim que o Pix for confirmado.
            </p>
            <a href={linkAsaas} target="_blank" rel="noopener noreferrer" className="btn-amazon" style={{ display: 'inline-block', padding: '15px 30px', fontSize: '1.1rem', background: '#0056b3', color: '#fff', textDecoration: 'none', borderRadius: '8px' }}>
              💳 Abrir Tela de Pagamento
            </a>
            
            <div style={{ margin: '30px 0 10px 0' }}>
              <div className="spinner" style={{ width: '30px', height: '30px', border: '3px solid #f3f3f3', borderTop: '3px solid #3498db', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
              <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
              <p style={{ fontSize: '0.8rem', color: '#999', marginTop: '10px' }}>Escutando o banco de dados...</p>
            </div>
          </div>
        )}

        {/* ESTADO 2: Pagou! */}
        {linkDownload && (
          <div style={{ background: '#f8f9fa', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', border: '2px solid #27ae60' }}>
            <h3 style={{ color: '#2c3e50', marginBottom: '15px' }}>{tituloLivro}</h3>
            <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '20px' }}>
              Seu arquivo está liberado! Por segurança, enviamos uma cópia para o seu e-mail.
            </p>
            <a href={linkDownload} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', padding: '15px 30px', fontSize: '1.2rem', background: '#27ae60', color: '#fff', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
              📥 Baixar Meu Livro Agora
            </a>
          </div>
        )}
      </div>
    </Layout>
  );
}