// ============================================================================
// AURA GLASS FINANÇAS — INTEGRAÇÃO COM GOOGLE GEMINI API (ANÁLISES, CHAT & VISÃO)
// ============================================================================

import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  formatBRL,
  formatMonthLabel,
  getCategoryById,
  getPaymentMethodById,
  shiftMonthKey
} from './data.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

async function callGeminiEndpoint({ apiKey, model, contents, systemInstruction, generationConfig = {} }) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('Chave da API Gemini não configurada. Toque em "Configurar Chave API" para adicionar.');
  }

  const candidateModels = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
  let lastError = null;

  for (const targetModel of candidateModels) {
    const url = `${GEMINI_API_BASE}/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(cleanKey)}`;
    const body = {
      contents,
      generationConfig: {
        temperature: 0.45,
        maxOutputTokens: 2048,
        ...generationConfig
      }
    };
    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();
      if (!text) {
        throw new Error('A API Gemini retornou uma resposta vazia.');
      }
      return { text, modelUsed: targetModel };
    }

    let errData = null;
    try {
      errData = await res.json();
    } catch {}
    const msg = errData?.error?.message || `Erro HTTP ${res.status}`;

    // Se for erro 404 de modelo indisponível naquela chave, tenta próximo fallback
    if (res.status === 404 && targetModel !== candidateModels[candidateModels.length - 1]) {
      lastError = new Error(msg);
      continue;
    }

    if (res.status === 400 && msg.toLowerCase().includes('api key')) {
      throw new Error('Chave da API Gemini inválida. Verifique se copiou a chave completa do Google AI Studio.');
    }
    if (res.status === 429) {
      throw new Error('Limite de requisições atingido temporariamente na sua chave Gemini (Quota 429). Aguarde alguns segundos e tente novamente.');
    }

    throw new Error(`Erro Gemini (${res.status}): ${msg}`);
  }

  throw lastError || new Error('Não foi possível conectar ao Gemini.');
}

export async function testGeminiConnection(apiKey, model = 'gemini-2.5-flash') {
  const result = await callGeminiEndpoint({
    apiKey,
    model,
    contents: [{ role: 'user', parts: [{ text: 'Responda apenas: Conexão Aura Glass ativa!' }] }],
    generationConfig: { maxOutputTokens: 30, temperature: 0.1 }
  });
  return result;
}

// ============================================================================
// CONSTRUTOR DE CONTEXTO FINANCEIRO COMPLETO PARA O CONSULTOR IA
// ============================================================================
export function buildFinancialContextPrompt(state, snapshot) {
  const monthName = formatMonthLabel(snapshot.monthKey);

  // Próximos 3 meses de parcelas comprometidas
  const futureMonths = [1, 2, 3].map((delta) => {
    const mk = shiftMonthKey(snapshot.monthKey, delta);
    const total = (state.transactions || [])
      .filter((t) => t.monthKey === mk && t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    return `${mk}: ${formatBRL(total)}`;
  });

  const topCats = snapshot.categoryBreakdown
    .slice(0, 8)
    .map((c) => {
      const budgetInfo = c.budget > 0 ? ` (Teto: ${formatBRL(c.budget)} | ${Math.round((c.spent / c.budget) * 100)}%)` : '';
      return `- ${c.icon} ${c.name}: ${formatBRL(c.spent)} em ${c.count} lançamentos${budgetInfo}`;
    })
    .join('\n');

  const fixedStr = snapshot.fixedBillsDetailed
    .map((b) => `- ${b.name}: ${formatBRL(b.effectiveAmount)} (Vence dia ${b.dueDay}) [${b.isPaid ? 'PAGO' : 'PENDENTE'}]`)
    .join('\n');

  const recentStr = snapshot.expenseTxs
    .slice(0, 20)
    .map((tx) => {
      const cat = getCategoryById(tx.category, 'expense');
      const m = getPaymentMethodById(tx.method);
      const inst = (tx.installmentTotal || 1) > 1 ? ` (${tx.installmentIndex}/${tx.installmentTotal})` : '';
      return `- [${tx.date}] ${tx.description}: ${formatBRL(tx.amount)} | ${cat.name} | ${m.short}${inst}`;
    })
    .join('\n');

  const goalsStr = (state.goals || [])
    .map((g) => `- ${g.icon || '🎯'} ${g.name}: ${formatBRL(g.currentAmount)} de ${formatBRL(g.targetAmount)} (${Math.round(((g.currentAmount || 0) / Math.max(1, g.targetAmount)) * 100)}%)`)
    .join('\n');

  return `Você é o Consultor Financeiro Pessoal Inteligente integrado ao app "Aura Glass Finanças".
Responda SEMPRE em Português do Brasil, de forma empática, direta, prática, elegante e usando os números reais do usuário abaixo.
Use formatação Markdown limpa (títulos curtos com ###, tópicos objetivos, valores em **negrito**). Evite textos genéricos; cite categorias, valores em R$ e percentuais reais dos dados fornecidos.

=== DADOS REAIS DO USUÁRIO (${monthName}) ===
• Salário Líquido Base: ${formatBRL(snapshot.baseSalary)}
• Adiantamento / Vale: ${formatBRL(snapshot.advanceSalary)}
• Benefício VR/VA: ${formatBRL(snapshot.benefitVR)}
• Rendas Extras no Mês: ${formatBRL(snapshot.extraIncomeTotal)}
• RECEITA TOTAL DO MÊS: ${formatBRL(snapshot.totalIncome)}
• Valor da Hora de Trabalho: ${snapshot.hourlyRate > 0 ? formatBRL(snapshot.hourlyRate) + '/h' : 'Não configurado'} (${snapshot.workHours}h/mês)

=== COMPROMETIMENTO DO SALÁRIO ===
• Compras / Gastos Variáveis Lançados: ${formatBRL(snapshot.variableExpensesTotal)}
• Contas Fixas Pagas: ${formatBRL(snapshot.fixedPaidTotal)} | Contas Fixas Pendentes: ${formatBRL(snapshot.fixedPendingTotal)}
• Guardado em Metas neste mês: ${formatBRL(snapshot.goalsSavedThisMonth)}
• TOTAL COMPROMETIDO NO MÊS: ${formatBRL(snapshot.totalCommitted)} (${snapshot.committedPct.toFixed(1)}% da renda)
• SALDO LIVRE REAL (após contas fixas pendentes): ${formatBRL(snapshot.freeBalanceAfterFixed)}
• Ritmo Diário Seguro restante: ${formatBRL(snapshot.safeDailyBudget)}/dia (${snapshot.remainingDays} dias restantes no mês | ${snapshot.daysToPayday} dias até próximo pagamento)
• Gastos no Cartão de Crédito neste mês: ${formatBRL(snapshot.creditSpentMonth)} (sendo ${formatBRL(snapshot.installmentsMonth)} em compras parceladas)
• Parcelas já agendadas para meses seguintes: ${futureMonths.join(' | ')}

=== REGRA 50 / 30 / 20 ATUAL ===
• Essenciais (Ideal 50% = ${formatBRL(snapshot.rule503020.needs.ideal)}): Gasto atual ${formatBRL(snapshot.rule503020.needs.spent)} (${snapshot.rule503020.needs.pct.toFixed(1)}%)
• Estilo de Vida / Desejos (Ideal 30% = ${formatBRL(snapshot.rule503020.wants.ideal)}): Gasto atual ${formatBRL(snapshot.rule503020.wants.spent)} (${snapshot.rule503020.wants.pct.toFixed(1)}%)
• Reserva & Futuro (Ideal 20% = ${formatBRL(snapshot.rule503020.future.ideal)}): Atual ${formatBRL(snapshot.rule503020.future.spent)} (${snapshot.rule503020.future.pct.toFixed(1)}%)

=== GASTOS POR CATEGORIA ===
${topCats || 'Nenhum gasto registrado neste mês ainda.'}

=== CONTAS FIXAS CADASTRADAS ===
${fixedStr || 'Nenhuma conta fixa cadastrada.'}

=== METAS E RESERVAS ===
${goalsStr || 'Nenhuma meta cadastrada.'}

=== ÚLTIMOS LANÇAMENTOS DO MÊS ===
${recentStr || 'Sem compras lançadas.'}`;
}

export const AI_PRESET_PROMPTS = {
  summary: {
    title: 'Resumo Executivo do Mês',
    prompt: 'Faça um resumo executivo completo do meu mês atual: avalie o comprometimento do meu salário, destaque minhas 3 maiores categorias de gasto, diga se meu ritmo diário está saudável até o próximo pagamento e me dê 3 recomendações práticas imediatas.'
  },
  salary: {
    title: 'Raio-X do Meu Salário',
    prompt: 'Analise profundamente como meu salário está sendo distribuído neste mês entre contas fixas, gastos variáveis, cartão/parcelas e reserva para o futuro. Compare com a regra 50-30-20 e mostre quantas horas do meu trabalho estão indo para cada área.'
  },
  savings: {
    title: 'Onde Posso Economizar?',
    prompt: 'Analise meus lançamentos recentes, categorias e tetos de orçamento para identificar possíveis vazamentos financeiros, compras por impulso ou excessos. Sugira cortes realistas informando exatamente quantos R$ posso economizar ainda neste mês e no próximo.'
  },
  forecast: {
    title: 'Previsão até o Fim do Mês',
    prompt: 'Com base no meu ritmo atual de gastos, nas contas fixas pendentes e nos dias restantes até meu próximo salário, projete como devo fechar o mês. Defina uma meta máxima de gasto diário e de fim de semana para fechar no azul com folga.'
  },
  credit: {
    title: 'Diagnóstico de Cartão & Parcelas',
    prompt: 'Avalie meus gastos no cartão de crédito e o impacto das parcelas atuais e dos próximos meses sobre o meu salário líquido. Diga qual é o limite seguro de novas compras parceladas para não sufocar minha renda futura.'
  },
  actionplan: {
    title: 'Plano de Ação de Metas',
    prompt: 'Crie um plano de ação mensal prático e motivador para acelerar minhas metas financeiras e reserva de emergência a partir do meu salário atual, sugerindo valores automáticos para guardar assim que o salário cair.'
  }
};

export async function askGeminiAdvisor({ apiKey, model, state, snapshot, userQuestion, chatHistory = [] }) {
  const systemInstruction = buildFinancialContextPrompt(state, snapshot);

  const historyContents = chatHistory.slice(-6).map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  }));

  const contents = [
    ...historyContents,
    { role: 'user', parts: [{ text: userQuestion }] }
  ];

  return callGeminiEndpoint({
    apiKey,
    model,
    contents,
    systemInstruction,
    generationConfig: {
      temperature: 0.5,
      maxOutputTokens: 2200
    }
  });
}

// ============================================================================
// LEITURA DE CUPOM FISCAL / COMPROVANTE POR FOTO COM GEMINI VISION
// ============================================================================
function compressImageToBase64(file, maxDim = 1100, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1];
        resolve({ base64, mimeType: 'image/jpeg' });
      };
      img.onerror = () => reject(new Error('Não foi possível processar a imagem selecionada.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

export async function scanReceiptWithGemini({ apiKey, model, file }) {
  const { base64, mimeType } = await compressImageToBase64(file);
  const validCatIds = EXPENSE_CATEGORIES.map((c) => `${c.id} (${c.name})`).join(', ');
  const validMethods = PAYMENT_METHODS.map((m) => `${m.id} (${m.name})`).join(', ');

  const prompt = `Analise esta foto de cupom fiscal, nota ou comprovante de pagamento e extraia os dados da compra em JSON puro.
Categorias permitidas (use o id): ${validCatIds}.
Formas de pagamento permitidas (use o id): ${validMethods}.
Retorne APENAS um objeto JSON com as chaves:
{
  "amount": numero_decimal_total_em_reais,
  "description": "Nome curto do estabelecimento ou item principal",
  "category": "id_da_categoria",
  "method": "id_do_metodo",
  "installments": numero_inteiro_parcelas_padrao_1,
  "date": "YYYY-MM-DD se visivel ou vazio"
}`;

  const result = await callGeminiEndpoint({
    apiKey,
    model,
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          { inlineData: { mimeType, data: base64 } }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 400,
      responseMimeType: 'application/json'
    }
  });

  const cleanJson = result.text.replace(/```json|```/gi, '').trim();
  return JSON.parse(cleanJson);
}

// ============================================================================
// RENDERIZADOR MARKDOWN SEGURO E ELEGANTE PARA OS RELATÓRIOS GEMINI
// ============================================================================
export function renderMarkdownSafe(mdText) {
  if (!mdText) return '';
  const escaped = String(mdText)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const lines = escaped.split(/\r?\n/);
  const html = [];
  let inList = false;

  const formatInline = (str) =>
    str
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      continue;
    }

    if (/^#{1,4}\s+/.test(line)) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      const title = formatInline(line.replace(/^#{1,4}\s+/, ''));
      html.push(`<h4 class="ai-md-heading">${title}</h4>`);
      continue;
    }

    if (/^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      if (!inList) {
        html.push('<ul class="ai-md-list">');
        inList = true;
      }
      const item = formatInline(line.replace(/^([-*•]|\d+\.)\s+/, ''));
      html.push(`<li>${item}</li>`);
      continue;
    }

    if (inList) {
      html.push('</ul>');
      inList = false;
    }
    html.push(`<p class="ai-md-p">${formatInline(line)}</p>`);
  }

  if (inList) html.push('</ul>');
  return html.join('');
}
