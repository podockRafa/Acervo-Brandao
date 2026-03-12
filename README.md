# Acervo B&A - Galeria Digital

Uma plataforma web interativa desenvolvida para conectar os **livros físicos** publicados por Rafael Brandão e Felipe Argollo ao universo digital. 

Este projeto atua como a extensão tecnológica da série de livros (como a coleção "Pequenos Exploradores"), transformando a experiência de leitura em uma jornada interativa. O objetivo é enriquecer o aprendizado, oferecendo aos usuários um acervo de referências visuais em alta qualidade, fotos reais (é feito uma curadoria bem minuciosa para verificação) e conteúdos expandidos.

![Status do Projeto](https://img.shields.io/badge/Status-Concluído-brightgreen)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)

---

## ✨ Funcionalidades

### 🌟 Área Pública (Galeria)
- **Navegação Dinâmica:** Organização inteligente por coleções e visualização de detalhes exclusivos para cada livro.
- **Experiência Visual Imersiva:** Lightbox (Zoom) nativo para exploração detalhada de imagens em tela cheia.
- **Player Imersivo para Vídeos:** Suporte a vídeos reproduzidos silenciosamente de forma automática (estilo GIF), otimizando dados e retendo a atenção das crianças e com áudio quando reproduzido em tela cheia.
- **UI/UX Mobile-First:** Design fluido e botões de ação (como "Voltar ao Topo" e "Comprar na Amazon") estrategicamente posicionados para o conforto no uso em smartphones durante a leitura.

### 🛡️ Área Administrativa (Gestão Restrita)
- **Painel Seguro:** Rotas protegidas e autenticação de usuários gerenciada pelo Firebase Auth.
- **Upload Inteligente:** Integração direta com a API do **Cloudinary** para upload de mídias, conversão em miniaturas e entrega via CDN (Content Delivery Network).
- **Gestão Completa de Acervo (CRUD):** - Criação de novas Séries e Livros.
  - Inserção e edição dinâmica de páginas, mídias e legendas.
  - Sistema de exclusão segura (Zona de Perigo).

---

## 🛠️ Tecnologias Utilizadas

Este projeto foi construído com ferramentas modernas do ecossistema front-end para garantir performance e segurança:

- **Frontend:** [React.js](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Backend as a Service:** [Firebase](https://firebase.google.com/) (Firestore Database & Authentication)
- **Gestão de Mídia:** [Cloudinary](https://cloudinary.com/) (Upload Widget & Hospedagem)
- **Roteamento:** React Router Dom v6
- **Estilização:** CSS3 puro com metodologias Grid/Flexbox para total controle responsivo.

---

## 📦 Como rodar localmente

Siga os passos abaixo para testar o projeto na sua máquina:

1. **Clone o repositório**

 

   git clone [https://github.com/podockRafa/Acervo-Brandao.git](https://github.com/podockRafa/Acervo-Brandao.git)

   cd acervo-brandao



2. **Instale as dependências**



npm install



3. **Configure as Variáveis de Ambiente**



Crie um arquivo .env.local na raiz do projeto (use o .env.example como base) e preencha com as suas chaves:



Snippet de código



# Firebase
VITE_FIREBASE_API_KEY=sua_chave_aqui
VITE_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu_projeto_id
VITE_FIREBASE_STORAGE_BUCKET=seu_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
VITE_FIREBASE_APP_ID=seu_app_id

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=seu_cloud_name
VITE_CLOUDINARY_PRESET=seu_preset



5. **Inicie o servidor**



npm run dev





📝 Autores e Iniciativa

Este projeto faz parte da iniciativa Livros Interativos Brandão & Argollo.


Rafael Brandão (Desenvolvimento & Engenharia de Software) - Acesse meu [Portfólio](https://rafael-brandao.web.app/)