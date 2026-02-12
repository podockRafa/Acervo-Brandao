# 🎨 Acervo Brandão - Galeria Digital

Uma plataforma interativa desenvolvida para conectar os **livros físicos** publicados por Rafael Brandão ao universo digital. 

Este projeto serve como um **Acervo de Referências Visuais e Conteúdo Expandido**. O objetivo é enriquecer a experiência de leitura, oferecendo aos leitores (sejam familiares, responsáveis, crianças ou público geral) acesso a imagens coloridas, guias visuais e materiais complementares.

![Status do Projeto](https://img.shields.io/badge/Status-Em_Desenvolvimento-yellow)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)

## 🚀 Funcionalidades

### 🌟 Área Pública (Galeria)
- **Navegação por Coleções:** Visualização organizada por séries de livros (ex: "Pequenos Exploradores").
- **Visualização de Detalhes:** Página exclusiva para cada livro.
- **Experiência Visual Imersiva:** Lightbox (Zoom) em tela cheia para melhor visualização da imagem.
- **Design Responsivo:** Funciona perfeitamente em tablets e celulares.

### 🛡️ Área Administrativa (Gestão)
- **Painel Seguro:** Painel administrativo protegido por login autenticado via Firebase.
- **Upload Inteligente:** Integração com **Cloudinary** para hospedagem e otimização de imagens.
- **Gestão Completa:**
  - Criar novas Séries.
  - Cadastrar novos Livros.
  - Adicionar páginas/conteúdos aos livros existentes.
  - Sistema de exclusão segura (Zona de Perigo).

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React.js + Vite
- **Backend as a Service:** Firebase (Firestore, Auth & Hosting)
- **Gestão de Mídia:** Cloudinary (Upload Widget & CDN)
- **Roteamento:** React Router Dom v6
- **Estilização:** CSS Modules & Layouts Responsivos

## 📦 Como rodar localmente

1. **Clone o repositório**
  
   git clone [https://github.com/podockRafa/Acervo-Brandao.git](https://github.com/podockRafa/Acervo-Brandao.git)
   cd acervo-brandao

2. **Instale as dependências**

npm install

3. **Configure as Variáveis de Ambiente**

Crie um arquivo .env.local na raiz e preencha com suas chaves:

Snippet de código

VITE_FIREBASE_API_KEY=sua_chave_aqui
VITE_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu_projeto_id
# ... outras chaves do Firebase

VITE_CLOUDINARY_CLOUD_NAME=seu_cloud_name
VITE_CLOUDINARY_PRESET=seu_preset

5. **Inicie o servidor**

npm run dev


📝 Autor
Desenvolvido por Rafael Brandão.

Este projeto é parte da iniciativa de Livros Interativos Brandão.