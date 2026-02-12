# 🎨 Acervo Brandão - Galeria Digital

Uma plataforma interativa desenvolvida para conectar livros físicos de caligrafia e pintura infantil ao mundo digital. O projeto serve como um **Acervo de Referências Visuais**, onde as crianças (e pais) podem consultar as imagens reais e coloridas das atividades propostas nos livros.

![Status do Projeto](https://img.shields.io/badge/Status-Em_Desenvolvimento-yellow)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)

## 🚀 Funcionalidades

### 🌟 Área Pública (Galeria)
- **Navegação por Coleções:** Visualização organizada por séries de livros (ex: "Pequenos Exploradores").
- **Visualização de Detalhes:** Página exclusiva para cada livro.
- **Lightbox Imersivo:** Zoom em tela cheia para visualização de detalhes das pinturas, com legendas explicativas.
- **Design Responsivo:** Funciona perfeitamente em tablets e celulares.

### 🛡️ Área Administrativa (Gestão)
- **Painel Seguro:** Login autenticado via Firebase.
- **Upload Inteligente:** Integração com **Cloudinary** para hospedagem e otimização de imagens.
- **Gestão Completa:**
  - Criar novas Séries.
  - Cadastrar novos Livros.
  - Adicionar páginas/conteúdos aos livros existentes.
  - Sistema de exclusão segura (Zona de Perigo).

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React.js + Vite
- **Banco de Dados & Auth:** Firebase (Firestore + Authentication)
- **Mídia:** Cloudinary (Upload Widget & CDN)
- **Roteamento:** React Router Dom v6
- **Estilização:** CSS3 Moderno (Grid & Flexbox)

## 📦 Como rodar localmente

1. **Clone o repositório**
   ```bash
   git clone [https://github.com/podockRafa/Acervo-Brandao.git](https://github.com/podockRafa/Acervo-Brandao.git)
   cd acervo-brandao
Instale as dependências

Bash
npm install
Configure as Variáveis de Ambiente
Crie um arquivo .env.local na raiz e preencha com suas chaves:

Snippet de código
VITE_FIREBASE_API_KEY=sua_chave_aqui
VITE_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu_projeto_id
# ... outras chaves do Firebase

VITE_CLOUDINARY_CLOUD_NAME=seu_cloud_name
VITE_CLOUDINARY_PRESET=seu_preset
Inicie o servidor

Bash
npm run dev
📝 Autor
Desenvolvido por Rafael Brandão.
Focado em criar soluções digitais que complementam a experiência educacional offline.

Este projeto é parte da iniciativa de Livros Interativos Brandão.