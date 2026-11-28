// ============================================================================
// AURA FINANÇAS — MODELO DE DADOS, PALETA SEMÂNTICA COM PROPÓSITO & CÁLCULOS
// ============================================================================
// Sistema Semântico de Cores:
// - Azul Safira (#2563EB / #0284C7): Gastos Essenciais & Estrutura (Meta 50%)
// - Âmbar Quente (#D97706 / #EA580C): Estilo de Vida, Desejos & Atenção (Meta 30%)
// - Verde Esmeralda (#059669 / #10B981): Salário, Entradas, Saldo Livre & Reserva
// - Índigo Sóbrio (#4F46E5 / #6366F1): Futuro, Educação, Parcelas & IA Gemini
// - Vermelho Coral (#DC2626): Exclusivo para Alertas, Atrasos & Limite Excedido

export const SEMANTIC_COLOR_GUIDE = [
  { id: 'emerald', name: 'Verde Esmeralda', hex: '#059669', purpose: 'Salário, Rendas, Saldo Positivo & Contas Pagas' },
  { id: 'sapphire', name: 'Azul Safira', hex: '#2563EB', purpose: 'Gastos Essenciais / Necessidades Básicas (50%)' },
  { id: 'amber', name: 'Âmbar Quente', hex: '#D97706', purpose: 'Estilo de Vida, Desejos (30%) & Atenção ao Limite' },
  { id: 'indigo', name: 'Índigo Sóbrio', hex: '#4F46E5', purpose: 'Futuro, Parcelas Futuras & Consultor Gemini IA' },
  { id: 'coral', name: 'Vermelho Coral', hex: '#DC2626', purpose: 'Alerta Real: Atrasos ou Orçamento Acima de 100%' }
];

export const EXPENSE_CATEGORIES = [
  // ESSENCIAIS (Tons Harmônicos de Azul Safira / Cerúleo)
  { id: 'mercado', name: 'Mercado', icon: '🛒', color: '#2563EB', bucket: 'needs', bucketLabel: 'Essencial', keywords: ['mercado', 'supermercado', 'atacadao', 'assaí', 'carrefour', 'pao de acucar', 'feira', 'hortifruti', 'açougue', 'padaria'] },
  { id: 'moradia', name: 'Casa & Utilidades', icon: '🏠', color: '#1D4ED8', bucket: 'needs', bucketLabel: 'Essencial', keywords: ['aluguel', 'condominio', 'condomínio', 'luz', 'energia', 'agua', 'água', 'gas', 'gás', 'internet', 'manutenção', 'limpeza'] },
  { id: 'transporte', name: 'Transporte & Combust.', icon: '🚗', color: '#0284C7', bucket: 'needs', bucketLabel: 'Essencial', keywords: ['uber', '99', 'gasolina', 'etanol', 'combustivel', 'combustível', 'posto', 'estacionamento', 'pedagio', 'pedágio', 'onibus', 'ônibus', 'metro', 'metrô'] },
  { id: 'saude', name: 'Saúde & Farmácia', icon: '💊', color: '#0E7490', bucket: 'needs', bucketLabel: 'Essencial', keywords: ['farmacia', 'farmácia', 'remedio', 'remédio', 'drogaria', 'medico', 'médico', 'consulta', 'exame', 'dentista', 'psicologo', 'academia'] },

  // ESTILO DE VIDA / DESEJOS (Tons Harmônicos de Âmbar / Terracota)
  { id: 'alimentacao', name: 'Refeição & Delivery', icon: '🍽️', color: '#D97706', bucket: 'wants', bucketLabel: 'Estilo de Vida', keywords: ['almoço', 'almoco', 'jantar', 'ifood', 'restaurante', 'lanche', 'pizza', 'hamburguer', 'cafe', 'café', 'sorvete', 'açaí', 'acai', 'bar'] },
  { id: 'compras', name: 'Compras & Pessoal', icon: '🛍️', color: '#EA580C', bucket: 'wants', bucketLabel: 'Estilo de Vida', keywords: ['roupa', 'tenis', 'tênis', 'shopee', 'mercado livre', 'amazon', 'shein', 'presente', 'perfume', 'corte', 'barbearia', 'salão', 'eletronico'] },
  { id: 'lazer', name: 'Lazer & Assinaturas', icon: '🎬', color: '#F59E0B', bucket: 'wants', bucketLabel: 'Estilo de Vida', keywords: ['cinema', 'netflix', 'spotify', 'youtube', 'jogo', 'game', 'passeio', 'viagem', 'hotel', 'show', 'ingresso', 'streaming'] },

  // FUTURO & RESERVA (Índigo & Esmeralda)
  { id: 'educacao', name: 'Educação & Carreira', icon: '📚', color: '#4F46E5', bucket: 'future', bucketLabel: 'Futuro', keywords: ['curso', 'livro', 'faculdade', 'escola', 'ingles', 'inglês', 'certificação', 'workshop'] },
  { id: 'investimento', name: 'Reserva & Investimento', icon: '📈', color: '#059669', bucket: 'future', bucketLabel: 'Futuro', keywords: ['reserva', 'poupança', 'tesouro', 'cdb', 'investimento', 'caixinha', 'previdencia'] },

  // NEUTRO ARDÓSIA
  { id: 'outros', name: 'Outros Gastos', icon: '📌', color: '#64748B', bucket: 'wants', bucketLabel: 'Diversos', keywords: ['outro', 'taxa', 'tarifa', 'imposto', 'diversos'] }
];

export const INCOME_CATEGORIES = [
  { id: 'salario_extra', name: 'Hora Extra / Bônus', icon: '⚡', color: '#059669' },
  { id: 'adiantamento', name: 'Vale / Adiantamento', icon: '💵', color: '#10B981' },
  { id: 'decimo_plr', name: '13º Salário / PLR / Férias', icon: '🏆', color: '#047857' },
  { id: 'freelance', name: 'Renda Extra / Freelance', icon: '💼', color: '#0D9488' },
  { id: 'reembolso', name: 'Reembolso / Pix Recebido', icon: '🔄', color: '#14B8A6' },
  { id: 'rendimento', name: 'Rendimentos / Dividendos', icon: '📈', color: '#059669' },
  { id: 'salario_ajuste', name: 'Salário Avulso', icon: '💰', color: '#059669' }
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
  { id: 'card_principal', name: 'Cartão Principal', color: '#4F46E5', limit: 5000, closingDay: 25, dueDay: 5, updatedAt: 0 }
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

export function formatDateTimeBR(timestamp) {
  if (!timestamp) return '';
  const dt = new Date(timestamp);
  return dt.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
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
// ============================================================================
export function parseQuickNaturalText(rawInput) {
  const text = (rawInput || '').trim();
  if (!text) return null;

  const lower = text.toLowerCase();

  let installments = 1;
  const instMatch = lower.match(/(?:em\s+)?(\d{1,2})\s*(?:x|vezes)\b/i);
  if (instMatch) {
    installments = Math.max(1, Math.min(24, parseInt(instMatch[1], 10)));
  }

  const textWithoutInst = text.replace(/(?:em\s+)?\d{1,2}\s*(?:x|vezes)\b/gi, ' ');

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

  let type = 'expense';
  if (/\b(recebi|sal[aá]rio|hora extra|b[oô]nus|freelance|freela|reembolso|entrada|rendimento)\b/i.test(lower)) {
    type = 'income';
  }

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
// MOTOR DE CONSOLIDAÇÃO FINANCEIRA DO MÊS + HISTÓRICO COMPARATIVO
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

  const goalsSavedThisMonth = (state.goals || []).reduce((sum, g) => {
    const monthDeposits = (g.history || [])
      .filter((h) => (h.date || '').startsWith(monthKey))
      .reduce((s, h) => s + Number(h.amount || 0), 0);
    return sum + monthDeposits;
  }, 0);

  const totalSpentRealized = variableExpensesTotal + fixedPaidTotal;
  const totalCommitted = variableExpensesTotal + totalFixed + goalsSavedThisMonth;

  const currentCashBalance = totalIncome - totalSpentRealized - goalsSavedThisMonth;
  const freeBalanceAfterFixed = totalIncome - totalCommitted;

  const committedPct = totalIncome > 0 ? (totalCommitted / totalIncome) * 100 : 0;

  const now = new Date();
  const currentMonthKey = getCurrentMonthKey(now);
  const [yearNum, monthNum] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();

  let remainingDays = daysInMonth;
  const payday = Math.min(28, Math.max(1, Number(salaryCfg.payday || 5)));
  let nextPayDate = new Date(now.getFullYear(), now.getMonth(), payday);
  if (now.getDate() >= payday) {
    nextPayDate = new Date(now.getFullYear(), now.getMonth() + 1, payday);
  }
  const daysToPayday = Math.max(1, Math.ceil((nextPayDate - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000));

  if (monthKey === currentMonthKey) {
    remainingDays = Math.max(1, daysInMonth - now.getDate() + 1);
  }

  const safeDailyBudget = Math.max(0, freeBalanceAfterFixed / Math.max(1, monthKey === currentMonthKey ? remainingDays : daysInMonth));

  const todayISO = getTodayISO();
  const spentToday = expenseTxs
    .filter((tx) => tx.date === todayISO)
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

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

  let needsSpent = 0;
  let wantsSpent = 0;
  let futureSpent = goalsSavedThisMonth;

  for (const c of Object.values(byCategoryMap)) {
    if (c.bucket === 'needs') needsSpent += c.spent;
    else if (c.bucket === 'wants') wantsSpent += c.spent;
    else if (c.bucket === 'future') futureSpent += c.spent;
  }

  const creditSpentMonth = expenseTxs
    .filter((tx) => tx.method === 'credit')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const installmentsMonth = expenseTxs
    .filter((tx) => (tx.installmentTotal || 1) > 1)
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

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

export function computeSixMonthHistory(state, centerMonthKey) {
  const offsets = [-4, -3, -2, -1, 0, 1];
  return offsets.map((delta) => {
    const mk = shiftMonthKey(centerMonthKey, delta);
    const hasAnyTx = (state.transactions || []).some((t) => t.monthKey === mk);
    const snap = computeMonthSnapshot(state, mk);
    return {
      monthKey: mk,
      label: formatShortMonthLabel(mk),
      isCurrent: delta === 0,
      hasActivity: hasAnyTx || delta === 0,
      income: hasAnyTx || delta >= 0 ? snap.totalIncome : 0,
      spent: hasAnyTx || delta >= 0 ? snap.variableExpensesTotal + snap.totalFixed : 0,
      balance: hasAnyTx || delta >= 0 ? snap.freeBalanceAfterFixed : 0,
      txCount: snap.monthTxs.length
    };
  });
}

// ============================================================================
// DADOS DE DEMONSTRAÇÃO REALISTAS (OPCIONAL COM 1 TOQUE)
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
  const ts = Date.now();

  return {
    salary: {
      baseNet: 5200,
      advanceAmount: 0,
      benefitVR: 750,
      includeBenefitInTotal: true,
      payday: 5,
      workHours: 200,
      monthlyOverrides: {},
      updatedAt: ts
    },
    transactions: [
      { id: uid('tx'), type: 'expense', amount: 428.9, category: 'mercado', method: 'debit', description: 'Supermercado Compra Mensal', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 9))}`, monthKey, createdAt: ts - 900000, updatedAt: ts - 900000 },
      { id: uid('tx'), type: 'expense', amount: 44.9, category: 'alimentacao', method: 'vr', description: 'Almoço Executivo', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 5))}`, monthKey, createdAt: ts - 700000, updatedAt: ts - 700000 },
      { id: uid('tx'), type: 'expense', amount: 185.0, category: 'transporte', method: 'credit', cardId: 'card_principal', description: 'Abastecimento Posto', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 4))}`, monthKey, createdAt: ts - 600000, updatedAt: ts - 600000 },
      { id: uid('tx'), type: 'expense', amount: 79.9, category: 'alimentacao', method: 'pix', description: 'Jantar Pizza Sexta', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 2))}`, monthKey, createdAt: ts - 400000, updatedAt: ts - 400000 },
      { id: uid('tx'), type: 'expense', amount: 89.4, category: 'saude', method: 'credit', cardId: 'card_principal', description: 'Farmácia Drogasil', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 1))}`, monthKey, createdAt: ts - 300000, updatedAt: ts - 300000 },
      { id: uid('tx'), type: 'expense', amount: 28.5, category: 'transporte', method: 'pix', description: 'Corrida Uber Centro', date: `${y}-${String(m).padStart(2, '0')}-${pad(todayDay)}`, monthKey, createdAt: ts - 120000, updatedAt: ts - 120000 },
      { id: uid('tx'), type: 'expense', amount: 18.9, category: 'alimentacao', method: 'pix', description: 'Café Expresso & Pão de Queijo', date: `${y}-${String(m).padStart(2, '0')}-${pad(todayDay)}`, monthKey, createdAt: ts - 60000, updatedAt: ts - 60000 },
      { id: uid('tx'), groupId: grpFone, type: 'expense', amount: 149.9, totalPurchase: 449.7, installmentIndex: 1, installmentTotal: 3, category: 'compras', method: 'credit', cardId: 'card_principal', description: 'Fone Bluetooth', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 3))}`, monthKey, createdAt: ts - 500000, updatedAt: ts - 500000 },
      { id: uid('tx'), groupId: grpFone, type: 'expense', amount: 149.9, totalPurchase: 449.7, installmentIndex: 2, installmentTotal: 3, category: 'compras', method: 'credit', cardId: 'card_principal', description: 'Fone Bluetooth', date: `${nextM1}-05`, monthKey: nextM1, createdAt: ts - 499999, updatedAt: ts - 499999 },
      { id: uid('tx'), groupId: grpFone, type: 'expense', amount: 149.9, totalPurchase: 449.7, installmentIndex: 3, installmentTotal: 3, category: 'compras', method: 'credit', cardId: 'card_principal', description: 'Fone Bluetooth', date: `${nextM2}-05`, monthKey: nextM2, createdAt: ts - 499998, updatedAt: ts - 499998 },
      { id: uid('tx'), type: 'income', amount: 420.0, category: 'salario_extra', method: 'pix', description: 'Horas Extras Projeto', date: `${y}-${String(m).padStart(2, '0')}-${pad(Math.max(1, todayDay - 6))}`, monthKey, createdAt: ts - 800000, updatedAt: ts - 800000 },
      { id: uid('tx'), type: 'expense', amount: 1940.0, category: 'mercado', method: 'debit', description: 'Despesas Gerais Mês Anterior', date: `${prevM1}-18`, monthKey: prevM1, createdAt: ts - 2500000, updatedAt: ts - 2500000 }
    ],
    fixedBills: [
      { id: uid('bill'), name: 'Moradia / Aluguel + Cond.', amount: 1450, dueDay: 10, category: 'moradia', active: true, updatedAt: ts, paidMonths: { [monthKey]: { paid: true, amount: 1450, updatedAt: ts } } },
      { id: uid('bill'), name: 'Energia Elétrica', amount: 195, dueDay: 15, category: 'moradia', active: true, updatedAt: ts, paidMonths: { [monthKey]: { paid: true, amount: 195, updatedAt: ts } } },
      { id: uid('bill'), name: 'Internet Fibra + Celular', amount: 149.9, dueDay: 20, category: 'moradia', active: true, updatedAt: ts, paidMonths: {} },
      { id: uid('bill'), name: 'Academia & Saúde', amount: 119.9, dueDay: 28, category: 'saude', active: true, updatedAt: ts, paidMonths: {} },
      { id: uid('bill'), name: 'Streaming (Música + Vídeo)', amount: 59.8, dueDay: 25, category: 'lazer', active: true, updatedAt: ts, paidMonths: {} }
    ],
    budgets: {
      mercado: 1100,
      alimentacao: 600,
      transporte: 450,
      compras: 400,
      lazer: 300,
      _updatedAt: ts
    },
    cards: [
      { id: 'card_principal', name: 'Cartão Principal', color: '#4F46E5', limit: 6000, closingDay: 26, dueDay: 5, updatedAt: ts }
    ],
    goals: [
      {
        id: uid('goal'),
        name: 'Reserva de Emergência',
        icon: '🛡️',
        targetAmount: 15000,
        currentAmount: 4850,
        color: '#059669',
        updatedAt: ts,
        history: [{ id: uid('dep'), amount: 650, date: `${monthKey}-06` }]
      },
      {
        id: uid('goal'),
        name: 'Férias & Viagem',
        icon: '✈️',
        targetAmount: 5000,
        currentAmount: 1600,
        color: '#2563EB',
        updatedAt: ts,
        history: [{ id: uid('dep'), amount: 250, date: `${monthKey}-06` }]
      }
    ]
  };
}
