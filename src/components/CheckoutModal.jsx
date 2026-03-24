import { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';

export default function CheckoutModal({ livro, onClose }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ nome: '', email: '', cpf: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const cpfLimpo = form.cpf.replace(/\D/g, '');

  if (cpfLimpo.length !== 11) {
    alert("CPF inválido. Digite os 11 números.");
    setLoading(false);
    return;
  }

  const functions = getFunctions();
  const criarCheckout = httpsCallable(functions, 'criarCheckout');

    try {
      const result = await criarCheckout({
        nome: form.nome,
        email: form.email,
        cpf: cpfLimpo,
        livroId: livro.id,
        titulo: livro.titulo,
        valor: parseFloat(livro.precoDigital.replace(',', '.'))
      });

      // ARQUITETURA SÊNIOR: Guarda o ID da venda e o link do Asaas na memória
      sessionStorage.setItem("pedidoAtual", result.data.vendaId);
      sessionStorage.setItem("linkPagamento", result.data.url);

      // Manda o usuário para a SUA página de sucesso, não pro Asaas direto
      window.location.href = '/sucesso';
      
    } catch (error) {
      console.error("Erro detalhado:", error);
      alert("Erro ao processar. Verifique os dados ou tente novamente.");
      setLoading(false);
    }
};

  return (
    <div className="lightbox" style={{ zIndex: 9999 }} onClick={onClose}>
      <div 
        className="card" 
        style={{ padding: '30px', maxWidth: '450px', width: '90%', cursor: 'default' }} 
        onClick={e => e.stopPropagation()} // Impede fechar ao clicar dentro do card
      >
        <h2 style={{ marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>Finalizar Compra</h2>
        <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '20px' }}>
          Você está adquirindo a versão digital de: <br/>
          <strong>{livro.titulo}</strong>
        </p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
            placeholder="Nome Completo" 
            required 
            onChange={e => setForm({...form, nome: e.target.value})} 
          />
          <input 
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
            type="email" 
            placeholder="E-mail (Para receber o livro)" 
            required 
            onChange={e => setForm({...form, email: e.target.value})} 
          />
          <input 
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
            placeholder="CPF (Somente números)" 
            required 
            maxLength="11"
            onChange={e => setForm({...form, cpf: e.target.value})} 
          />
          
          <button 
            className="btn-digital" 
            type="submit" 
            disabled={loading} 
            style={{ border: 'none', cursor: loading ? 'not-allowed' : 'pointer', width: '100%' }}
          >
            {loading ? 'Preparando Checkout...' : `Pagar R$ ${livro.precoDigital}`}
          </button>
          
          <button 
            type="button" 
            onClick={onClose} 
            style={{ border: 'none', background: 'none', color: '#999', cursor: 'pointer', marginTop: '10px' }}
          >
            Voltar ao catálogo
          </button>
        </form>
      </div>
    </div>
  );
}