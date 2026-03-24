# Acervo B&A - Galeria Digital & E-commerce Inteligente

Uma plataforma web interativa desenvolvida para conectar os **livros físicos** publicados por Rafael Brandão e Felipe Argollo ao universo digital, evoluindo para um **ecossistema completo de vendas automatizadas e Business Intelligence (BI)**.

Este projeto atua como a extensão tecnológica da série de livros (como a coleção "Pequenos Exploradores"), transformando a experiência de leitura em uma jornada interativa. O objetivo é enriquecer o aprendizado, oferecendo aos usuários um acervo de referências visuais em alta qualidade, fotos reais (é feito uma curadoria bem minuciosa para verificação) e conteúdos expandidos. Além disso, gerencia o ciclo completo de vendas de produtos digitais, desde o checkout transparente até a entrega automatizada e análise de lucro líquido (DRE) em tempo real.

![Status do Projeto](https://img.shields.io/badge/Status-Concluído-brightgreen)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Google Cloud](https://img.shields.io/badge/GoogleCloud-4285F4?style=for-the-badge&logo=google-cloud&logoColor=white)

---

## ✨ Funcionalidades Principais

### 🌟 Área Pública (Galeria) & E-commerce Automatizado
- **Navegação Dinâmica:** Organização inteligente por coleções e visualização de detalhes exclusivos para cada livro.
- **Experiência Visual Imersiva:** Lightbox (Zoom) nativo para exploração detalhada de imagens em tela cheia.
- **Player Imersivo para Vídeos:** Suporte a vídeos reproduzidos silenciosamente de forma automática (estilo GIF), otimizando dados e retendo a atenção das crianças e com áudio quando reproduzido em tela cheia.
- **Motor de Vendas Serverless:** Checkout transparente integrado à API do Asaas (Pix, Boleto, Cartão).
- **Entrega Automática:** Webhooks configurados no Google Cloud Functions para envio instantâneo do e-book via e-mail (Nodemailer) após a confirmação do pagamento.
- **UI/UX Mobile-First:** Design fluido e botões de ação (como "Voltar ao Topo" e "Comprar Livro Físico") estrategicamente posicionados para o conforto no uso em smartphones durante a navegação.

### 🛡️ Área Administrativa (CMS Customizado)
- **Painel Seguro:** Rotas protegidas e autenticação de usuários gerenciada pelo Firebase Auth.
- **Upload Inteligente:** Integração direta com a API do **Cloudinary** para upload de mídias, conversão em miniaturas e entrega via CDN (Content Delivery Network).
- **Gestão Completa de Acervo (CRUD):** - Criação de novas Séries e Livros.
  - Inserção e edição dinâmica de páginas, mídias e legendas.
  - Sistema de exclusão segura (Zona de Perigo).

### 📊 Dashboard Analítico (Business Intelligence e DRE)
- **Rastreamento de Eventos (Tracking):** Monitoramento invisível de intenção de compra (cliques nos botões de Físico vs. Digital).
- **Análise de Conversão:** Cálculo dinâmico da taxa de conversão individual de cada livro.
- **DRE Automatizado:** Simulador financeiro integrado ao banco de dados que calcula o **Lucro Líquido Real**, descontando automaticamente as taxas exatas de gateway por meio de pagamento, impostos e custos operacionais (tráfego, hospedagem, etc.).

---

## 🛠️ Tecnologias Utilizadas

- **Frontend:** [React.js](https://reactjs.org/) + [Vite](https://vitejs.dev/) + React Router Dom v6
- **Backend & Serverless:** [Node.js](https://nodejs.org/) + Google Cloud Functions
- **Banco de Dados & Auth:** [Firebase](https://firebase.google.com/) (Firestore, Storage, Authentication)
- **APIs & Integrações:** Asaas API (Pagamentos), Nodemailer (E-mails transacionais), Cloudinary API (Gestão de Imagens)
- **Data Visualization:** [Recharts](https://recharts.org/) (Gráficos interativos para o BI)
- **Estilização:** CSS3 puro com Grid/Flexbox focado em responsividade.

---

## 📦 Como rodar localmente

Siga os passos abaixo para testar o projeto na sua máquina:

1. **Clone o repositório**

 

   git clone [https://github.com/podockRafa/Acervo-Brandao.git](https://github.com/podockRafa/Acervo-Brandao.git)

   cd acervo-brandao



2. **Instale as dependências do Front-end e Back-end**



npm install
cd functions
npm install
cd ..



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


Crie também um arquivo .env dentro da pasta functions para o Back-end:

Snippet de código

ASAAS_TOKEN=sua_chave_api_do_asaas
EMAIL_PASS=sua_senha_de_app_do_gmail


5. **Inicie o servidor**



npm run dev





📝 Autores e Iniciativa

Este projeto faz parte da iniciativa Livros Interativos Brandão & Argollo.


Rafael Brandão (Desenvolvimento Full-Stack & Engenharia de Dados) - Acesse meu [Portfólio](https://rafael-brandao.web.app/)