import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';

// Importando as páginas que criamos
import Home from './pages/Home';
import Colecoes from './pages/Colecoes';
import Serie from './pages/Serie';
import DetalheLivro from './pages/DetalheLivro';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Catalogo from './pages/Catalogo';
import Sucesso from './pages/Sucesso';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/colecoes" element={<Colecoes />} />
        <Route path="/serie/:nomeSerie" element={<Serie />} />
        <Route path="/livro/:id" element={<DetalheLivro />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/sucesso" element={<Sucesso />} />
        
        {/* Rotas Restritas */}
        <Route path="/login-admin" element={<Login />} />
        <Route path="/gestao-acervo" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}