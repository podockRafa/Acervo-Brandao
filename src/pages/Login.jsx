import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase'; 
import { signInWithEmailAndPassword } from 'firebase/auth';

// Estilos locais para simplificar
const inputStyle = { padding: '12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15, width: '100%', boxSizing: 'border-box', color: '#333', background: 'white', outline: 'none' };
const btnSaveStyle = { padding: '14px', background: '#27ae60', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 16, marginTop: 10 };

export default function Login() {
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