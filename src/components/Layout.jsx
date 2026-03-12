import { useNavigate, Link } from 'react-router-dom';
import '../App.css';

export default function Layout({ children }) {
  const navigate = useNavigate();
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand" onClick={() => navigate('/')}>
          Acervo <span>B&A</span>
        </div>
        <nav>
          <ul className="nav-links">
            <li className="nav-item" onClick={() => navigate('/')}>Início</li>
            <li className="nav-item" onClick={() => navigate('/colecoes')}>Coleções</li> 
          </ul>
        </nav>
        <Link to="/login-admin" className="admin-link">Gestão (Restrita)</Link>
      </aside>

      {/* Transformamos o main em flex para jogar o rodapé sempre para o fundo */}
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        
        {/* O flex: 1 faz o conteúdo empurrar o rodapé para baixo */}
        <div style={{ flex: 1 }}>
          {children}
        </div>

        {/* --- RODAPÉ DO DESENVOLVEDOR --- */}
        <div style={{
          textAlign: 'center', 
          marginTop: '60px', 
          paddingTop: '30px', 
          paddingBottom: '20px', /* Diminuí um pouco o padding inferior para não ficar um buraco em branco enorme */
          borderTop: '1px solid #eaeaea',
          fontSize: '0.9rem',
          color: '#888',
          width: '100%'
        }}>
          <p style={{ margin: 0 }}>
            🚀 Desenvolvido por{' '}
            <a 
              href="https://rafael-brandao.web.app/" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ 
                color: '#2c3e50', 
                fontWeight: 'bold', 
                textDecoration: 'none',
                transition: 'color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.color = '#c0392b'} // Fica vermelho elegante ao passar o mouse
              onMouseLeave={(e) => e.target.style.color = '#2c3e50'}
            >
              Rafael Brandão
            </a>
          </p>
        </div>

      </main>
    </div>
  );
}