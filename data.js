// ============================================================================
// AURA GLASS FINANÇAS — MODELO DE DADOS, CATEGORIAS, PARSER RÁPIDO & CÁLCULOS
// ============================================================================

export const EXPENSE_CATEGORIES = [
  { id: 'mercado', name: 'Mercado', icon: '🛒', color: '#38bdf8', bucket: 'needs', keywords: ['mercado', 'supermercado', 'atacadao', 'assaí', 'carrefour', 'pao de acucar', 'feira', 'hortifruti', 'açougue', 'padaria'] },
  { id: 'alimentacao', name: 'Refeição & Delivery', icon: '🍽️', color: '#fb923c', bucket: 'wants', keywords: ['almoço', 'almoco', 'jantar', 'ifood', 'restaurante', 'lanche', 'pizza', 'hamburguer', 'cafe', 'café', 'sorvete', 'açaí', 'acai', 'bar'] },
  { id: 'transporte', name: 'Transporte & Combust.', icon: '🚗', color: '#a855f7', bucket: 'needs', keywords: ['uber', '99', 'gasolina', 'etanol', 'combustivel', 'combustível', 'posto', 'estacionamento', 'pedagio', 'pedágio', 'onibus', 'ônibus', 'metro', 'metrô'] },
  { id: 'moradia', name: 'Casa & Utilidades', icon: '🏠', color: '#2dd4bf', bucket: 'needs', keywords: ['aluguel', 'condominio', 'condomínio', 'luz', 'energia', 'agua', 'água', 'gas', 'gás', 'internet', 'manutenção', 'limpeza'] },
  { id: 'saude', name: 'Saúde & Farmácia', icon: '💊', color: '#fb7185', bucket: 'needs', keywords: ['farmacia', 'farmácia', 'remedio', 'remédio', 'drogaria', 'medico', 'médico', 'consulta', 'exame', 'dentista', 'psicologo', 'academia'] },
  { id: 'compras', name: 'Compras & Pessoal', icon: '🛍️', color: '#f472b6', bucket: 'wants', keywords: ['roupa', 'tenis', 'tênis', 'shopee', 'mercado livre', 'amazon', 'shein', 'presente', 'perfume', 'corte', 'barbearia', 'salão', 'eletronico'] },
  { id: 'lazer', name: 'Lazer & Assinaturas', icon: '🎬', color: '#818cf8', bucket: 'wants', keywords: ['cinema', 'netflix', 'spotify', 'youtube', 'jogo', 'game', 'passeio', 'viagem', 'hotel', 'show', 'ingresso', 'streaming'] },
  { id: 'educacao', name: 'Educação & Carreira', icon: '📚', color: '#facc15', bucket: 'future', keywords: ['curso', 'livro', 'faculdade', 'escola', 'ingles', 'inglês', 'certificação', 'workshop'] },
  { id: 'investimento', name: 'Reserva & Futuro', icon: '📈', color: '#34d399', bucket: 'future', keywords: ['reserva', 'poupança', 'tesouro', 'cdb', 'investimento', 'caixinha', 'previdencia'] },
  { id: 'outros', name: 'Outros Gastos', icon: '✨', color: '#94a3b8', bucket: 'wants', keywords: ['outro', 'taxa', 'tarifa', 'imposto', 'diversos'] }
];

export const INCOME_CATEGORIES = [
  { id: 'salario_extra', name: 'Hora Extra / Bônus', icon: '⚡', color: '#34d399' },
  { id: 'adiantamento', name: 'Vale / Adiantamento', icon: '💵', color: '#38bdf8' },
  { id: 'decimo_plr', name: '13º Salário / PLR / Férias', icon: '🏆', color: '#facc15' },
  { id: 'freelance', name: 'Renda Extra / Freelance', icon: '💼', color: '#a855f7' },
  { id: 'reembolso', name: 'Reembolso / Pix Recebido', icon: '🔄', color: '#2dd4bf' },
  { id: 'rendimento', name: 'Rendimentos / Dividendos', icon: '📈', color: '#4ade80' },
  { id: 'salario_ajuste', name: 'Salário Avulso', icon: '💰', color: '#10b981' }
];

export const PAYMENT_METHODS = [
  { id: 'pix', name: 'Pix', icon: '⚡', short: 'Pix' },
  { id: 'credit', name: 'Cartão de Crédito', icon: '💳', short: 'Crédito' },
  { id: 'debit', name: 'Cartão de Débito', icon: '🏧', short: 'Débito' },
  { id: 'vr', name: 'Vale Refeição / Alim.', icon: '🍽️', short: 'VR/VA' },
  { id: 'cash', name: 'Dinheiro', icon: '💵', short: 'Dinheiro' }
];

export const DEFAULT_QUICK_PRESETS = [
  { id: 'p_mercado', label: 'Mercado', icon: '🛒', category: 'mercado', method: 'debit' },
  { id: 'p_almoco', label: 'Refeição', icon: '🍽️', category: 'alimentacao', method: 'vr' },
  { id: 'p_cafe', label: 'Café / Lanche', icon: '☕', category: 'alimentacao', method: 'pix' },
  { id: 'p_uber', label: 'Uber / 99', icon: '🚗', category: 'transporte', method: 'pix' },
  { id: 'p_combustivel', label: 'Combustível', icon: '⛽', category: 'transporte', method: 'credit' },
  { id: 'p_farmacia', label: 'Farmácia', icon: '💊', category: 'saude', method: 'credit' },
  { id: 'p_compra', label: 'Compra Online', icon: '🛍️', category: 'compras', method: 'credit' }
];

export const DEFAULT_CARDS = [
  { id: 'card_principal', name: 'Cartão Principal', color: '#8b5cf6', limit: 5000, closingDay: 25, dueDay: 5 }
];

export function getCategoryById(id, type = 'expense') {
  if (type === 'income') {
    return INCOME_CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES[0];
  }
  return EXPENSE_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

export function getPaymentMethodById(id) {
  return PAYMENT_METHODS.find((m) => m.id === id) || PAYMENT_METHODS[0];
}

export function formatBRL(value, discrete = false) {
  const num = Number(value) || 0;
  if (discrete) {
    return 'R$ •••••';
  }
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export function formatCompactBRL(value, discrete = false) {
  const num = Number(value) || 0;
  if (discrete) return 'R$ •••';
  if (Math.abs(num) >= 10000) {
    return `R$ ${(num / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`;
  }
  return formatBRL(num, false);
}

export function getCurrentMonthKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function shiftMonthKey(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return getCurrentMonthKey(d);
}

export function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const str = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatShortMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const mon = date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  return `${mon.charAt(0).toUpperCase() + mon.slice(1)}/${String(y).slice(-2)}`;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateRelative(isoDate) {
  if (!isoDate) return '';
  const today = getTodayISO();
  if (isoDate === today) return 'Hoje';

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yIso = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
  if (isoDate === yIso) return 'Ontem';

  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
}

export function formatWorkHours(amount, hourlyRate) {
  if (!hourlyRate || hourlyRate <= 0 || !amount || amount <= 0) return '';
  const hoursFloat = amount / hourlyRate;
  if (hoursFloat < 0.08) return '< 5min de trabalho';
  const wholeHours = Math.floor(hoursFloat);
  const mins = Math.round((hoursFloat - wholeHours) * 60);
  if (wholeHours === 0) return `${mins}min de trabalho`;
  if (mins === 0) return `${wholeHours}h de trabalho`;
  return `${wholeHours}h ${mins}min de trabalho`;
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// ============================================================================
// PARSER LOCAL INTELIGENTE DE LINGUAGEM NATURAL (VOZ OU TEXTO EM PORTUGUÊS)
// Ex: "Mercado Assaí 248,90 no crédito em 3x" ou "Uber 24,50 pix"
// ============================================================================
export function parseQuickNaturalText(rawInput) {
  const text = (rawInput || '').trim();
  if (!text) return null;

  const lower = text.toLowerCase();

  // 1. Detectar parcelas (ex: "em 3x", "3x", "10 vezes")
  let installments = 1;
  const instMatch = lower.match(/(?:em\s+)?(\d{1,2})\s*(?:x|vezes)\b/i);
  if (instMatch) {
    installments = Math.max(1, Math.min(24, parseInt(instMatch[1], 10)));
  }

  // Remover trecho de "3x" temporariamente para não confundir com o valor em R$
  const textWithoutInst = text.replace(/(?:em\s+)?\d{1,2}\s*(?:x|vezes)\b/gi, ' ');

  // 2. Detectar valor monetário (ex: R$ 1.240,50 | 184,90 | 45.50 | 38)
  let amount = 0;
  const moneyRegex = /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+,\d{1,2}|\d+[.,]\d{1,2}|\d+)/i;
  const moneyMatch = textWithoutInst.match(moneyRegex);
  if (moneyMatch) {
    let numStr = moneyMatch[1];
    if (numStr.includes(',') && numStr.includes('.')) {
      numStr = numStr.replace(/\./g, '').replace(',', '.');
    } else if (numStr.includes(',')) {
      numStr = numStr.replace(',', '.');
    }
    amount = parseFloat(numStr) || 0;
  }

  // 3. Detectar forma de pagamento
  let method = 'pix';
  if (installments > 1 || /\b(cr[eé]dito|cartao|cart[aã]o|nubank|inter|itau|ita[uú]|bradesco|santander|fatura)\b/i.test(lower)) {
    method = 'credit';
  } else if (/\b(d[eé]bito)\b/i.test(lower)) {
    method = 'debit';
  } else if (/\b(vr|va|vale|alelo|sodexo|pluxee|ticket|flash)\b/i.test(lower)) {
    method = 'vr';
  } else if (/\b(dinheiro|esp[eé]cie)\b/i.test(lower)) {
    method = 'cash';
  } else if (/\b(pix)\b/i.test(lower)) {
    method = 'pix';
  }

  // 4. Detectar se é receita ou despesa
  let type = 'expense';
  if (/\b(recebi|sal[aá]rio|hora extra|b[oô]nus|freelance|freela|reembolso|entrada|rendimento)\b/i.test(lower)) {
    type = 'income';
  }

  // 5. Detectar categoria pelas palavras-chave
  let category = type === 'income' ? 'salario_extra' : 'outros';
  if (type === 'expense') {
    for (const cat of EXPENSE_CATEGORIES) {
      if (cat.keywords.some((kw) => lower.includes(kw))) {
        category = cat.id;
        break;
      }
    }
  } else {
    if (/adiantamento|vale/.test(lower)) category = 'adiantamento';
    else if (/13|plr|f[eé]rias/.test(lower)) category = 'decimo_plr';
    else if (/freela|extra/.test(lower)) category = 'freelance';
    else if (/reembolso/.test(lower)) category = 'reembolso';
  }

  // 6. Limpar descrição
  let description = textWithoutInst
    .replace(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+,\d{1,2}|\d+[.,]\d{1,2}|\d+)/i, '')
    .replace(/\b(no|na|pelo|pela|via|com|de|em|pix|cr[eé]dito|d[eé]bito|cart[aã]o|dinheiro|vr|va|vale|reais)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!description) {
    description = getCategoryById(category, type).name;
  } else {
    description = description.charAt(0).toUpperCase() + description.slice(1);
  }

  return {
    type,
    amount,
    category,
    method,
    installments,
    description
  };
}

// ============================================================================
// MOTOR DE CONSOLIDAÇÃO FINANCEIRA DO MÊS (SALÁRIO + GASTOS + FIXOS + METAS)
// ============================================================================
export function computeMonthSnapshot(state, monthKey) {
  const salaryCfg = state.salary || {
    baseNet: 0,
    advanceAmount: 0,
    benefitVR: 0,
    includeBenefitInTotal: true,
    payday: 5,
    workHours: 220,
    monthlyOverrides: {}
  };

  const override = salaryCfg.monthlyOverrides?.[monthKey];
  const baseSalary = override?.baseNet !== undefined ? Number(override.baseNet) : Number(salaryCfg.baseNet || 0);
  const advanceSalary = override?.advanceAmount !== undefined ? Number(override.advanceAmount) : Number(salaryCfg.advanceAmount || 0);
  const benefitVR = override?.benefitVR !== undefined ? Number(override.benefitVR) : Number(salaryCfg.benefitVR || 0);

  const recurringSalaryTotal =
    baseSalary +
    advanceSalary +
    (salaryCfg.includeBenefitInTotal ? benefitVR : 0);

  const workHours = Math.max(1, Number(salaryCfg.workHours || 220));
  const hourlyRate = (baseSalary + advanceSalary) > 0 ? (baseSalary + advanceSalary) / workHours : 0;

  // Transações pertencentes a este mês (YYYY-MM)
  const monthTxs = (state.transactions || [])
    .filter((tx) => tx.monthKey === monthKey)
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

  const extraIncomeTxs = monthTxs.filter((tx) => tx.type === 'income');
  const expenseTxs = monthTxs.filter((tx) => tx.type === 'expense');

  const extraIncomeTotal = extraIncomeTxs.reduce((acc, tx) => acc + Number(tx.amount || 0), 0);
  const totalIncome = recurringSalaryTotal + extraIncomeTotal;

  const variableExpensesTotal = expenseTxs.reduce((acc, tx) => acc + Number(tx.amount || 0), 0);

  // Contas fixas do mês
  const fixedBills = (state.fixedBills || []).filter((b) => b.active !== false);
  let fixedPaidTotal = 0;
  let fixedPendingTotal = 0;

  const fixedBillsDetailed = fixedBills.map((bill) => {
    const paidRecord = bill.paidMonths?.[monthKey];
    const isPaid = Boolean(paidRecord?.paid);
    const effectiveAmount = paidRecord?.amount !== undefined ? Number(paidRecord.amount) : Number(bill.amount || 0);
    if (isPaid) fixedPaidTotal += effectiveAmount;
    else fixedPendingTotal += effectiveAmount;
    return {
      ...bill,
      isPaid,
      effectiveAmount
    };
  });

  const totalFixed = fixedPaidTotal + fixedPendingTotal;

  // Aportes em metas realizados no mês
  const goalsSavedThisMonth = (state.goals || []).reduce((sum, g) => {
    const monthDeposits = (g.history || [])
      .filter((h) => (h.date || '').startsWith(monthKey))
      .reduce((s, h) => s + Number(h.amount || 0), 0);
    return sum + monthDeposits;
  }, 0);

  // Total efetivamente já gasto + contas fixas pagas + metas
  const totalSpentRealized = variableExpensesTotal + fixedPaidTotal;
  // Total comprometido no mês (incluindo contas fixas que ainda vão vencer neste mês)
  const totalCommitted = variableExpensesTotal + totalFixed + goalsSavedThisMonth;

  const currentCashBalance = totalIncome - totalSpentRealized - goalsSavedThisMonth;
  const freeBalanceAfterFixed = totalIncome - totalCommitted;

  const committedPct = totalIncome > 0 ? (totalCommitted / totalIncome) * 100 : 0;

  // Dias até o próximo pagamento & ritmo diário seguro
  const now = new Date();
  const currentMonthKey = getCurrentMonthKey(now);
  const [yearNum, monthNum] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();

  let remainingDays = daysInMonth;
  let daysToPayday = 0;

  const payday = Math.min(28, Math.max(1, Number(salaryCfg.payday || 5)));
  let nextPayDate = new Date(now.getFullYear(), now.getMonth(), payday);
  if (now.getDate() >= payday) {
    nextPayDate = new Date(now.getFullYear(), now.getMonth() + 1, payday);
  }
  daysToPayday = Math.max(1, Math.ceil((nextPayDate - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000));

  if (monthKey === currentMonthKey) {
    remainingDays = Math.max(1, daysInMonth - now.getDate() + 1);
  }

  const safeDailyBudget = Math.max(0, freeBalanceAfterFixed / Math.max(1, monthKey === currentMonthKey ? remainingDays : daysInMonth));

  // Gasto de hoje
  const todayISO = getTodayISO();
  const spentToday = expenseTxs
    .filter((tx) => tx.date === todayISO)
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  // Agrupamento por categoria (somando variáveis + contas fixas na categoria correspondente)
  const byCategoryMap = {};
  for (const cat of EXPENSE_CATEGORIES) {
    byCategoryMap[cat.id] = {
      ...cat,
      spent: 0,
      count: 0,
      budget: Number(state.budgets?.[cat.id] || 0)
    };
  }

  for (const tx of expenseTxs) {
    const cid = byCategoryMap[tx.category] ? tx.category : 'outros';
    byCategoryMap[cid].spent += Number(tx.amount || 0);
    byCategoryMap[cid].count += 1;
  }

  for (const bill of fixedBillsDetailed) {
    const cid = byCategoryMap[bill.category] ? bill.category : 'moradia';
    byCategoryMap[cid].spent += bill.effectiveAmount;
    byCategoryMap[cid].count += 1;
  }

  const categoryBreakdown = Object.values(byCategoryMap)
    .filter((c) => c.spent > 0 || c.budget > 0)
    .sort((a, b) => b.spent - a.spent);

  // Regra 50 / 30 / 20 sobre o Salário/Renda
  let needsSpent = 0;
  let wantsSpent = 0;
  let futureSpent = goalsSavedThisMonth;

  for (const c of Object.values(byCategoryMap)) {
    if (c.bucket === 'needs') needsSpent += c.spent;
    else if (c.bucket === 'wants') wantsSpent += c.spent;
    else if (c.bucket === 'future') futureSpent += c.spent;
  }

  // Gastos no cartão de crédito neste mês e parcelas
  const creditSpentMonth = expenseTxs
    .filter((tx) => tx.method === 'credit')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const installmentsMonth = expenseTxs
    .filter((tx) => (tx.installmentTotal || 1) > 1)
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  // Série diária do mês (1..daysInMonth)
  const dailySeries = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    spent: 0,
    cumulative: 0
  }));

  for (const tx of expenseTxs) {
    const dayPart = parseInt((tx.date || '').split('-')[2], 10);
    if (dayPart >= 1 && dayPart <= daysInMonth) {
      dailySeries[dayPart - 1].spent += Number(tx.amount || 0);
    }
  }
  let runCum = 0;
  for (const item of dailySeries) {
    runCum += item.spent;
    item.cumulative = runCum;
  }

  return {
    monthKey,
    baseSalary,
    advanceSalary,
    benefitVR,
    recurringSalaryTotal,
    extraIncomeTotal,
    totalIncome,
    hourlyRate,
    workHours,
    variableExpensesTotal,
    fixedPaidTotal,
    fixedPendingTotal,
    totalFixed,
    goalsSavedThisMonth,
    totalSpentRealized,
    totalCommitted,
    currentCashBalance,
    freeBalanceAfterFixed,
    committedPct,
    safeDailyBudget,
    daysToPayday,
    remainingDays,
    daysInMonth,
    spentToday,
    creditSpentMonth,
    installmentsMonth,
    monthTxs,
    expenseTxs,
    extraIncomeTxs,
    fixedBillsDetailed,
    categoryBreakdown,
    dailySeries,
    rule503020: {
      needs: { spent: needsSpent, ideal: totalIncome * 0.5, pct: totalIncome > 0 ? (needsSpent / totalIncome) * 100 : 0 },
      wants: { spent: wantsSpent, ideal: totalIncome * 0.3, pct: totalIncome > 0 ? (wantsSpent / totalIncome) * 100 : 0 },
      future: { spent: futureSpent, ideal: totalIncome * 0.2, pct: totalIncome > 0 ? (futureSpent / totalIncome) * 100 : 0 }
    }
  };
}

// ============================================================================
// GERADOR DE DADOS DE DEMONSTRAÇÃO REALISTAS (OPCIONAL COM 1 TOQUE)
// ============================================================================
export function createDemoDataset() {
  const now = new Date();
  const monthKey = getCurrentMonthKey(now);
  const [y, m] = monthKey.split('-').map(Number);
  const pad = (n) => String(Math.min(n, 28)).padStart(2, '0');
  const todayDay = Math.min(now.getDate(), 27);

  const nextM1 = shiftMonthKey(monthKey, 1);
  const nextM2 = shiftMonthKey(monthKey, 2);
  const prevM1 = shiftMonthKey(monthKey, -1);

  const grpFone = uid('grp');

  return {
    salary: {
      baseNet: 5200,
      advanceAmount: 0,
      benefitVR: 750,
      includeBenefitInTotal: true,
      payday: 5,
      workHours: 200,
      monthlyOverrides: {}
    },
    transactions: [
      { id: uid('tx'), type: 'expense', amount: 428.9, category: 'mercado', method: 'debit', description: 'Supermercado Compra Mensal', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 9))}`, monthKey, createdAt: Date.now() - 900000 },
      { id: uid('tx'), type: 'expense', amount: 44.9, category: 'alimentacao', method: 'vr', description: 'Almoço Executivo', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 5))}`, monthKey, createdAt: Date.now() - 700000 },
      { id: uid('tx'), type: 'expense', amount: 185.0, category: 'transporte', method: 'credit', cardId: 'card_principal', description: 'Abastecimento Posto', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 4))}`, monthKey, createdAt: Date.now() - 600000 },
      { id: uid('tx'), type: 'expense', amount: 79.9, category: 'alimentacao', method: 'pix', description: 'Jantar Pizza Sexta', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 2))}`, monthKey, createdAt: Date.now() - 400000 },
      { id: uid('tx'), type: 'expense', amount: 89.4, category: 'saude', method: 'credit', cardId: 'card_principal', description: 'Farmácia Drogasil', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 1))}`, monthKey, createdAt: Date.now() - 300000 },
      { id: uid('tx'), type: 'expense', amount: 28.5, category: 'transporte', method: 'pix', description: 'Corrida Uber Centro', date: `${y}-${String(m).padStart(2, '0')}-${pad(todayDay)}`, monthKey, createdAt: Date.now() - 120000 },
      { id: uid('tx'), type: 'expense', amount: 18.9, category: 'alimentacao', method: 'pix', description: 'Café Expresso & Pão de Queijo', date: `${y}-${String(m).padStart(2, '0')}-${pad(todayDay)}`, monthKey, createdAt: Date.now() - 60000 },
      { id: uid('tx'), groupId: grpFone, type: 'expense', amount: 149.9, totalPurchase: 449.7, installmentIndex: 1, installmentTotal: 3, category: 'compras', method: 'credit', cardId: 'card_principal', description: 'Fone Bluetooth', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 3))}`, monthKey, createdAt: Date.now() - 500000 },
      { id: uid('tx'), groupId: grpFone, type: 'expense', amount: 149.9, totalPurchase: 449.7, installmentIndex: 2, installmentTotal: 3, category: 'compras', method: 'credit', cardId: 'card_principal', description: 'Fone Bluetooth', date: `${nextM1}-05`, monthKey: nextM1, createdAt: Date.now() - 499999 },
      { id: uid('tx'), groupId: grpFone, type: 'expense', amount: 149.9, totalPurchase: 449.7, installmentIndex: 3, installmentTotal: 3, category: 'compras', method: 'credit', cardId: 'card_principal', description: 'Fone Bluetooth', date: `${nextM2}-05`, monthKey: nextM2, createdAt: Date.now() - 499998 },
      { id: uid('tx'), type: 'income', amount: 420.0, category: 'salario_extra', method: 'pix', description: 'Horas Extras Projeto', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 6))}`, monthKey, createdAt: Date.now() - 800000 },
      { id: uid('tx'), type: 'expense', amount: 1940.0, category: 'mercado', method: 'debit', description: 'Despesas Gerais Mês Anterior', date: `${prevM1}-18`, monthKey: prevM1, createdAt: Date.now() - 2500000 }
    ],
    fixedBills: [
      { id: uid('bill'), name: 'Moradia / Aluguel + Cond.', amount: 1450, dueDay: 10, category: 'moradia', active: true, paidMonths: { [monthKey]: { paid: true, amount: 1450 } } },
      { id: uid('bill'), name: 'Energia Elétrica', amount: 195, dueDay: 15, category: 'moradia', active: true, paidMonths: { [monthKey]: { paid: true, amount: 195 } } },
      { id: uid('bill'), name: 'Internet Fibra + Celular', amount: 149.9, dueDay: 20, category: 'moradia', active: true, paidMonths: {} },
      { id: uid('bill'), name: 'Academia & Saúde', amount: 119.9, dueDay: 28, category: 'saude', active: true, paidMonths: {} },
      { id: uid('bill'), name: 'Streaming (Música + Vídeo)', amount: 59.8, dueDay: 25, category: 'lazer', active: true, paidMonths: {} }
    ],
    budgets: {
      mercado: 1100,
      alimentacao: 600,
      transporte: 450,
      compras: 400,
      lazer: 300
    },
    cards: [
      { id: 'card_principal', name: 'Nubank Ultravioleta', color: '#8b5cf6', limit: 6000, closingDay: 26, dueDay: 5 }
    ],
    goals: [
      {
        id: uid('goal'),
        name: 'Reserva de Emergência',
        icon: '🛡️',
        targetAmount: 15000,
        currentAmount: 4850,
        color: '#34d399',
        history: [{ id: uid('dep'), amount: 650, date: `${monthKey}-06` }]
      },
      {
        id: uid('goal'),
        name: 'Férias & Viagem',
        icon: '✈️',
        targetAmount: 5000,
        currentAmount: 1600,
        color: '#38bdf8',
        history: [{ id: uid('dep'), amount: 250, date: `${monthKey}-06` }]
      }
    ]
  };
}
