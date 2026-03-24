const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const axios = require("axios");
const nodemailer = require("nodemailer"); // <-- IMPORTANTE: Chamando o carteiro

admin.initializeApp();

const ASAAS_URL = "https://api.asaas.com/v3";

// --- FUNÇÃO 1: CRIAR O CHECKOUT (Continua igual) ---
exports.criarCheckout = onCall({ 
  
  region: "us-central1",
  cors: true 
}, async (request) => {
  const apiKey = process.env.ASAAS_TOKEN;
 
  const { nome, email, cpf, livroId, titulo, valor } = request.data;

  try {
    const resCliente = await axios.post(`${ASAAS_URL}/customers`, {
      name: nome, email: email, cpfCnpj: cpf
    }, { headers: { access_token: apiKey } });

    const clienteId = resCliente.data.id;

    const resCobranca = await axios.post(`${ASAAS_URL}/payments`, {
      customer: clienteId,
      billingType: "UNDEFINED",
      value: valor,
      description: `Livro Digital: ${titulo}`,
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      externalReference: livroId 
    }, { headers: { access_token: apiKey } });

    await admin.firestore().collection("vendas").add({
      clienteNome: nome,
      clienteEmail: email,
      livroId: livroId,
      livroTitulo: titulo,
      valor: valor,
      status: "PENDENTE",
      asaasId: resCobranca.data.id,
      criadoEm: admin.firestore.FieldValue.serverTimestamp()
    });

    const vendaRef = await admin.firestore().collection("vendas").add({
      clienteNome: nome,
      clienteEmail: email,
      livroId: livroId,
      livroTitulo: titulo,
      valor: valor,
      status: "PENDENTE",
      asaasId: resCobranca.data.id,
      criadoEm: admin.firestore.FieldValue.serverTimestamp()
    });

    return { url: resCobranca.data.invoiceUrl, 
      vendaId: vendaRef.id };

  } catch (error) {
    console.error("ERRO DETALHADO ASAAS:", error.response?.data || error.message);
    throw new HttpsError("internal", "Erro ao processar pagamento.");
  }
});

// --- FUNÇÃO 2: WEBHOOK DO ASAAS (A Mágica da Entrega) ---
exports.asaasWebhook = onRequest({ 
  region: "us-central1",
  cors: true,
  secrets: ["EMAIL_PASS"] // <-- IMPORTANTE: Liberando a sua senha pro código usar
}, async (req, res) => {
  
  const { event, payment } = req.body;

  if (!event || !payment) {
    return res.status(400).send("Dados inválidos");
  }

  console.log(`Evento recebido: ${event} | Pagamento: ${payment.id}`);

  if (event === "PAYMENT_CONFIRMED" || event === "PAYMENT_RECEIVED") {
    
    const querySnapshot = await admin.firestore()
      .collection("vendas")
      .where("asaasId", "==", payment.id)
      .get();

    if (!querySnapshot.empty) {
      const vendaDoc = querySnapshot.docs[0];
      const dadosVenda = vendaDoc.data();

      // Só executa se ainda não tiver sido pago (evita mandar 2 emails se o Asaas avisar 2 vezes)
      if (dadosVenda.status !== "PAGO") {
        
        // 1. Atualizar status na venda
        await vendaDoc.ref.update({
          status: "PAGO",
          pagoEm: admin.firestore.FieldValue.serverTimestamp(),
          formaPagamento: payment.billingType
        });

        // 2. Buscar o arquivo do Livro no banco de dados
        const livroDoc = await admin.firestore().collection("livros").doc(dadosVenda.livroId).get();
        const dadosLivro = livroDoc.data();
        
        // Substitua 'arquivoPdf' pelo nome do campo onde você guarda o link do livro no Firebase
        const linkDoLivro = dadosLivro.arquivoPdf || "Link indisponível"; 

        // 3. Preparar o Carteiro
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: 'aquela.lojinha2024@gmail.com', // Seu e-mail
            pass: process.env.EMAIL_PASS       // Sua senha secreta
          }
        });

        // 4. Montar o visual do E-mail
        const mailOptions = {
          from: '"Acervo Brandão" <aquela.lojinha2024@gmail.com>', // Quem envia
          to: dadosVenda.clienteEmail, // Quem recebe
          subject: `Seu livro digital chegou: ${dadosVenda.livroTitulo}! 🎉`,
          html: `
            <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
              <h2 style="color: #2c3e50;">Olá, ${dadosVenda.clienteNome}!</h2>
              <p>O seu pagamento foi confirmado com sucesso. Muito obrigado por adquirir a versão digital de <strong>${dadosVenda.livroTitulo}</strong>.</p>
              <p>O seu PDF já está pronto para download. Clique no botão abaixo para acessá-lo:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${linkDoLivro}" style="background-color: #27ae60; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">📥 Baixar Meu Livro</a>
              </div>
              <p style="font-size: 14px; color: #7f8c8d;">Boa leitura e obrigado por apoiar o meu trabalho!</p>
              <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;">
              <p style="font-size: 12px; color: #95a5a6; text-align: center;">Acervo Brandão &copy; 2026</p>
            </div>
          `
        };

        // 5. Enviar de fato!
        await transporter.sendMail(mailOptions);
        console.log(`Sucesso! E-mail com o livro ${dadosVenda.livroTitulo} enviado para ${dadosVenda.clienteEmail}`);
      }
    }
  }

  res.status(200).send("OK");
});