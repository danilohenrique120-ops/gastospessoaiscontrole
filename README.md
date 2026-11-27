# ✨ Aura Glass — Controle Pessoal de Gastos & Salário (Mobile + Tablet + Gemini IA)

Aplicativo progressivo (**PWA**) com estética **Liquid Glass** desenvolvido para controle financeiro pessoal completo no **celular** (lançamento de compras em tempo real em até 3 segundos) e no **tablet** (painel executivo em grade Bento).

## 🚀 Principais Recursos

- **💰 Gestão Inteligente de Salário & Rendas**:
  - Salário líquido base, adiantamento/vale, benefício VR/VA e horas trabalhadas no mês.
  - Cálculo automático do **Valor da Sua Hora Trabalhada** (mostra quantas horas de trabalho cada compra custa).
  - **Termômetro do Salário**, **Ritmo Diário Seguro** (*quanto você pode gastar por dia até o próximo pagamento*) e **Regra 50 / 30 / 20** automática.
- **⚡ Lançamento em Tempo Real no Celular**:
  - Teclado numérico tátil Glass com máscara automática em centavos (`3490` → `R$ 34,90`).
  - Atalhos de **1 toque** para compras frequentes (Mercado, Refeição, Café, Uber, Combustível, Farmácia).
  - **Ditado por Voz (`🎙️`)** e barra inteligente em linguagem natural (*"Mercado 184,90 crédito 3x"*).
  - **Scanner de Cupom Fiscal (`📷`) com Gemini Vision** para extrair valor, estabelecimento e categoria por foto.
- **💳 Cartões, Parcelamentos Futuros, Contas Fixas & Caixinhas**:
  - Compras parceladas distribuídas automaticamente nos meses seguintes + gráfico de **Projeção de Parcelas (6 meses)**.
  - Checklist mensal de **Contas Fixas & Assinaturas** já reservadas do saldo livre do salário.
  - **Tetos de gastos por categoria** e **Metas / Reserva de Emergência**.
- **✨ Consultor Financeiro Integrado com Google Gemini API**:
  - Conecte sua própria **Gemini API Key** diretamente no app (armazenada localmente apenas no seu aparelho).
  - 6 diagnósticos de 1 toque + chat livre contextualizado com todos os números reais do seu mês.
- **📱 Sincronização Celular ↔ Tablet & Privacidade**:
  - **Modo Discreto (`👁️`)** para ocultar valores em locais públicos.
  - Exportação/Importação `.json`, planilha `.csv` compatível com Excel em Português e sincronização opcional em tempo real via Firebase Firestore.

## 📲 Como Instalar no Celular e Tablet

1. Abra o link publicado na **Vercel** pelo navegador:
   - **Android (Chrome)**: toque no menu `⋮` → **Instalar aplicativo** / **Adicionar à tela inicial**.
   - **iPhone / iPad (Safari)**: toque em **Compartilhar** (`↑`) → **Adicionar à Tela de Início**.
2. Na aba **Gemini IA** ou **Ajustes**, cole sua chave do [Google AI Studio](https://aistudio.google.com/app/apikey) para ativar resumos e análises inteligentes.
