// ============================================================================
// AURA GLASS FINANÇAS — CONTROLADOR PRINCIPAL (MOBILE + TABLET + GEMINI IA)
// ============================================================================

import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  computeMonthSnapshot,
  createDemoDataset,
  formatBRL,
  formatCompactBRL,
  formatDateRelative,
  formatMonthLabel,
  formatWorkHours,
  getCategoryById,
  getCurrentMonthKey,
  getPaymentMethodById,
  getTodayISO,
  parseQuickNaturalText,
  shiftMonthKey,
  uid
} from './data.js';

import {
  cloudRuntime,
  connectCloudSync,
  createInitialState,
  disconnectCloudSync,
  exportBackupJSON,
  exportTransactionsCSV,
  importBackupJSON,
  loadAppState,
  loadCloudConfig,
  loadGeminiConfig,
  parseFirebaseConfigInput,
  saveAppState,
  saveCloudConfig,
  saveGeminiConfig
} from './storage.js';

import {
  renderCategoryDonutSVG,
  renderDailyPaceChartSVG,
  renderFutureInstallmentsChart,
  renderSalaryAnatomyBar
} from './charts.js';

import {
  AI_PRESET_PROMPTS,
  askGeminiAdvisor,
  renderMarkdownSafe,
  scanReceiptWithGemini,
  testGeminiConnection
} from './gemini.js';

// ============================================================================
// ESTADO EM EXECUÇÃO
// ============================================================================
let appState = loadAppState();
let geminiConfig = loadGeminiConfig();

const ui = {
  activeNav: 'dashboard',
  activeMonth: getCurrentMonthKey(),
  txFilterType: 'all',
  txFilterCategory: 'all',
  txFilterMethod: 'all',
  txSearch: '',
  aiChatHistory: [],
  aiBusy: false,
  // Estado do Modal de Lançamento Rápido
  entry: {
    editingId: null,
    type: 'expense',
    cents: 0,
    category: 'mercado',
    method: 'pix',
    cardId: 'card_principal',
    installments: 1,
    description: '',
    date: getTodayISO()
  }
};

const $ = (id) => document.getElementById(id);

// ============================================================================
// SISTEMA DE TOASTS COM SUPORTE A "DESFAZER"
// ============================================================================
function showToast(message, { undoCallback = null, duration = 4200 } = {}) {
  const container = $('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'glass-toast';

  const span = document.createElement('span');
  span.textContent = message;
  toast.appendChild(span);

  if (undoCallback) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo-btn';
    btn.textContent = 'Desfazer';
    btn.addEventListener('click', () => {
      undoCallback();
      toast.remove();
    });
    toast.appendChild(btn);
  }

  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, duration);
}

function haptic(ms = 14) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// NAVEGAÇÃO ENTRE TELAS E MODAIS
// ============================================================================
function switchView(navName) {
  ui.activeNav = navName;
  document.querySelectorAll('.app-view').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${navName}`);
  });
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === navName);
  });
  $('mainScrollArea')?.scrollTo({ top: 0, behavior: 'smooth' });
  renderAll();
}

function openModal(modalId) {
  $(modalId)?.classList.remove('hidden');
}

function closeModal(modalId) {
  $(modalId)?.classList.add('hidden');
}

// ============================================================================
// RENDERIZAÇÃO PRINCIPAL DE TODAS AS VISÕES
// ============================================================================
function renderAll() {
  const snap = computeMonthSnapshot(appState, ui.activeMonth);
  const discrete = Boolean(appState.discreteMode);

  // Header & Atmosfera
  $('currentMonthLabel').textContent = formatMonthLabel(ui.activeMonth);
  $('discreteIcon').textContent = discrete ? '🙈' : '👁️';

  const hasKey = Boolean(geminiConfig.apiKey);
  $('geminiHeaderDot')?.classList.toggle('connected', hasKey);
  $('geminiKeyBtnLabel').textContent = hasKey ? 'Chave Conectada ✓' : 'Configurar API Key';
  $('geminiModelSelect').value = geminiConfig.model || 'gemini-2.5-flash';

  // Ajustar cor dinâmica sutil dos orbes conforme saúde do salário
  updateAmbientMood(snap);

  // Sidebar de Tablet
  $('sidebarSafeDaily').textContent = `${formatBRL(snap.safeDailyBudget, discrete)}/dia`;
  $('sidebarNextPayday').textContent = `${snap.daysToPayday} ${snap.daysToPayday === 1 ? 'dia' : 'dias'}`;

  renderDashboard(snap, discrete);
  renderTransactionsView(snap, discrete);
  renderSalaryPlanningView(snap, discrete);
  renderAdvisorView(snap);
  renderPastDescriptionsDatalist();
}

function updateAmbientMood(snap) {
  const orb1 = $('ambientOrb1');
  const orb2 = $('ambientOrb2');
  if (!orb1 || !orb2) return;

  if (snap.totalIncome > 0 && snap.committedPct > 100) {
    orb1.style.background = '#fb7185';
    orb2.style.background = '#f59e0b';
  } else if (snap.totalIncome > 0 && snap.committedPct > 80) {
    orb1.style.background = '#fbbf24';
    orb2.style.background = '#a855f7';
  } else {
    orb1.style.background = '#38bdf8';
    orb2.style.background = '#a855f7';
  }
}

// ============================================================================
// VIEW 1: DASHBOARD / VISÃO GERAL
// ============================================================================
function renderDashboard(snap, discrete) {
  const isFresh =
    snap.totalIncome === 0 &&
    (appState.transactions || []).length === 0 &&
    (appState.fixedBills || []).length === 0;
  $('onboardingBanner')?.classList.toggle('hidden', !isFresh);

  // Hero Card
  $('heroFreeBalance').textContent = formatBRL(snap.freeBalanceAfterFixed, discrete);
  $('heroTotalIncome').textContent = formatBRL(snap.totalIncome, discrete);
  $('heroTotalCommitted').textContent = formatBRL(snap.totalCommitted, discrete);
  $('heroVariableHint').textContent = `Compras: ${formatCompactBRL(snap.variableExpensesTotal, discrete)} • Fixos: ${formatCompactBRL(snap.totalFixed, discrete)}`;

  const cashDiffNote =
    snap.fixedPendingTotal > 0
      ? `Saldo em conta hoje: ${formatBRL(snap.currentCashBalance, discrete)} (${formatBRL(snap.fixedPendingTotal, discrete)} reservado p/ fixas)`
      : `Saldo líquido disponível no mês (${snap.expenseTxs.length} compras registradas)`;
  $('heroCashSubtitle').textContent = cashDiffNote;

  // Saúde e Barra de Comprometimento
  const badge = $('heroHealthBadge');
  const fill = $('heroProgressFill');
  const pctClamped = Math.min(100, Math.max(0, snap.committedPct));
  fill.style.width = `${pctClamped.toFixed(1)}%`;

  badge.classList.remove('warning', 'danger');
  fill.classList.remove('over');

  if (snap.totalIncome <= 0) {
    badge.textContent = 'Defina seu Salário';
    $('heroMeterText').textContent = 'Configure seu salário para ver o percentual';
    $('heroRemainingPct').textContent = '—';
  } else if (snap.committedPct > 100) {
    badge.textContent = 'Acima da Renda';
    badge.classList.add('danger');
    fill.classList.add('over');
    $('heroMeterText').textContent = `${snap.committedPct.toFixed(0)}% do salário comprometido`;
    $('heroRemainingPct').textContent = `Excedeu ${formatCompactBRL(Math.abs(snap.freeBalanceAfterFixed), discrete)}`;
  } else if (snap.committedPct >= 80) {
    badge.textContent = 'Atenção ao Teto';
    badge.classList.add('warning');
    fill.classList.add('over');
    $('heroMeterText').textContent = `${snap.committedPct.toFixed(0)}% da renda comprometida`;
    $('heroRemainingPct').textContent = `${(100 - snap.committedPct).toFixed(0)}% livre`;
  } else {
    badge.textContent = 'Saúde Excelente';
    $('heroMeterText').textContent = `${snap.committedPct.toFixed(0)}% da renda comprometida`;
    $('heroRemainingPct').textContent = `${(100 - snap.committedPct).toFixed(0)}% livre`;
  }

  // 3 Métricas Práticas Diárias
  $('statSafeDaily').textContent = formatBRL(snap.safeDailyBudget, discrete);
  $('statPaydayCountdown').textContent = `Próx. salário em ${snap.daysToPayday}d (dia ${appState.salary.payday || 5})`;

  $('statSpentToday').textContent = formatBRL(snap.spentToday, discrete);
  if (snap.safeDailyBudget > 0 && snap.spentToday > snap.safeDailyBudget) {
    $('statTodayVsSafe').textContent = 'Acima da meta de hoje';
  } else if (snap.spentToday === 0) {
    $('statTodayVsSafe').textContent = 'Zero gastos hoje ✨';
  } else {
    $('statTodayVsSafe').textContent = 'Dentro do ritmo seguro';
  }

  $('statHourlyRate').textContent = snap.hourlyRate > 0 ? `${formatBRL(snap.hourlyRate, discrete)}/h` : 'Configure';
  $('statWorkHoursLabel').textContent = `${snap.workHours}h mensais`;

  // Faixa de Atalhos Rápidos 1-Toque
  renderQuickPresetsStrip();

  // Bento A: Anatomia do Salário + Regra 50/30/20
  $('dashboardAnatomyHost').innerHTML = renderSalaryAnatomyBar(snap, discrete);
  renderRule503020(snap, discrete);

  // Bento B: Donut + Categorias
  $('dashboardDonutHost').innerHTML = renderCategoryDonutSVG(snap, discrete);
  renderDashboardCategoryList(snap, discrete);

  // Clique em segmento do donut filtra extrato
  $('dashboardDonutHost').querySelectorAll('.donut-segment').forEach((seg) => {
    seg.addEventListener('click', () => {
      ui.txFilterCategory = seg.dataset.cat || 'all';
      ui.txFilterType = 'expense';
      switchView('transactions');
    });
  });

  // Bento C: Gráfico de Ritmo Diário
  $('dashboardDailyChartHost').innerHTML = renderDailyPaceChartSVG(snap, discrete);

  // Bento D: Contas Fixas Pendentes & Alertas de Teto
  renderDashboardAlerts(snap, discrete);

  // Bento E: Últimos Lançamentos
  renderRecentTransactions(snap, discrete);
}

function renderQuickPresetsStrip() {
  const host = $('quickPresetsBar');
  if (!host) return;

  const specialButtons = `
    <button type="button" class="preset-pill-btn special-ai" id="btnStripVoice">
      <span>🎙️</span><span>Por Voz</span>
    </button>
    <button type="button" class="preset-pill-btn special-ai" id="btnStripReceipt">
      <span>📷</span><span>Ler Cupom IA</span>
    </button>
  `;

  const presetButtons = (appState.quickPresets || [])
    .map(
      (p) => `
      <button type="button" class="preset-pill-btn" data-preset-cat="${escapeHtml(p.category)}" data-preset-method="${escapeHtml(p.method)}" data-preset-label="${escapeHtml(p.label)}">
        <span>${p.icon}</span>
        <span>${escapeHtml(p.label)}</span>
      </button>
    `
    )
    .join('');

  host.innerHTML = specialButtons + presetButtons;

  $('btnStripVoice')?.addEventListener('click', () => {
    openQuickEntryModal();
    setTimeout(() => startVoiceRecognition(), 180);
  });

  $('btnStripReceipt')?.addEventListener('click', () => {
    openQuickEntryModal();
    setTimeout(() => $('inpReceiptPhoto')?.click(), 150);
  });

  host.querySelectorAll('[data-preset-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openQuickEntryModal({
        type: 'expense',
        category: btn.dataset.presetCat,
        method: btn.dataset.presetMethod,
        description: btn.dataset.presetLabel
      });
    });
  });
}

function renderRule503020(snap, discrete) {
  const host = $('dashboardRule503020Host');
  if (!host) return;

  const rows = [
    { label: 'Essenciais (Meta ≤ 50%)', data: snap.rule503020.needs, limitPct: 50, color: '#38bdf8' },
    { label: 'Estilo de Vida (Meta ≤ 30%)', data: snap.rule503020.wants, limitPct: 30, color: '#a855f7' },
    { label: 'Reserva & Futuro (Meta ≥ 20%)', data: snap.rule503020.future, limitPct: 20, color: '#34d399' }
  ];

  host.innerHTML = rows
    .map((r) => {
      const widthPct = Math.min(100, r.data.pct);
      const isOver = r.limitPct !== 20 && r.data.pct > r.limitPct;
      const barColor = isOver ? '#fb7185' : r.color;
      return `
        <div class="rule-item">
          <div class="rule-row-top">
            <span>${r.label}</span>
            <strong>${formatCompactBRL(r.data.spent, discrete)} (${r.data.pct.toFixed(0)}%)</strong>
          </div>
          <div class="rule-bar-bg">
            <div class="rule-bar-fill" style="width:${widthPct.toFixed(1)}%; background:${barColor}"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderDashboardCategoryList(snap, discrete) {
  const host = $('dashboardCategoryList');
  if (!host) return;

  const top = snap.categoryBreakdown.filter((c) => c.spent > 0).slice(0, 5);
  if (!top.length) {
    host.innerHTML = `<p class="card-sub">Nenhuma despesa registrada neste mês.</p>`;
    return;
  }

  host.innerHTML = top
    .map((c) => {
      const pctIncome = snap.totalIncome > 0 ? `${((c.spent / snap.totalIncome) * 100).toFixed(0)}% do salário` : `${c.count} lanç.`;
      const budgetNote = c.budget > 0 ? ` • Teto ${Math.round((c.spent / c.budget) * 100)}%` : '';
      return `
        <button type="button" class="cat-row-btn" data-filtercat="${c.id}">
          <span class="cat-ico-dot" style="background:${c.color}24; color:${c.color}">${c.icon}</span>
          <div class="cat-row-mid">
            <div class="cat-row-title">
              <span>${escapeHtml(c.name)}</span>
              <strong>${formatBRL(c.spent, discrete)}</strong>
            </div>
            <div class="cat-row-sub">${pctIncome}${budgetNote}</div>
          </div>
        </button>
      `;
    })
    .join('');

  host.querySelectorAll('[data-filtercat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.txFilterCategory = btn.dataset.filtercat;
      ui.txFilterType = 'expense';
      switchView('transactions');
    });
  });
}

function renderDashboardAlerts(snap, discrete) {
  const host = $('dashboardAlertsHost');
  if (!host) return;

  const items = [];
  const todayDay = new Date().getDate();
  const isCurrentMonth = ui.activeMonth === getCurrentMonthKey();

  // Contas fixas ainda não pagas
  const pendingBills = snap.fixedBillsDetailed
    .filter((b) => !b.isPaid)
    .sort((a, b) => a.dueDay - b.dueDay);

  for (const bill of pendingBills.slice(0, 3)) {
    const overdue = isCurrentMonth && bill.dueDay < todayDay;
    const dueSoon = isCurrentMonth && bill.dueDay >= todayDay && bill.dueDay - todayDay <= 3;
    const cls = overdue ? 'danger' : dueSoon ? 'warn' : '';
    const statusTxt = overdue
      ? `Venceu dia ${bill.dueDay} • Toque p/ quitar`
      : `Vence dia ${bill.dueDay}`;

    items.push(`
      <div class="alert-tile ${cls}">
        <div class="alert-tile-info">
          <strong>📌 ${escapeHtml(bill.name)}</strong>
          <small>${statusTxt} • ${formatBRL(bill.effectiveAmount, discrete)}</small>
        </div>
        <button type="button" class="chip-action-btn" data-paybill="${bill.id}">Marcar Pago ✓</button>
      </div>
    `);
  }

  // Categorias acima de 80% do teto
  const hotBudgets = snap.categoryBreakdown.filter((c) => c.budget > 0 && c.spent / c.budget >= 0.8);
  for (const b of hotBudgets.slice(0, 2)) {
    const ratio = Math.round((b.spent / b.budget) * 100);
    items.push(`
      <div class="alert-tile ${ratio >= 100 ? 'danger' : 'warn'}">
        <div class="alert-tile-info">
          <strong>${b.icon} Teto ${escapeHtml(b.name)}: ${ratio}%</strong>
          <small>${formatBRL(b.spent, discrete)} de ${formatBRL(b.budget, discrete)}</small>
        </div>
      </div>
    `);
  }

  if (!items.length) {
    host.innerHTML = `
      <div class="alert-tile">
        <div class="alert-tile-info">
          <strong>✅ Tudo em dia neste mês!</strong>
          <small>Nenhuma conta fixa atrasada nem teto de categoria estourado.</small>
        </div>
      </div>
    `;
    return;
  }

  host.innerHTML = items.join('');
  host.querySelectorAll('[data-paybill]').forEach((btn) => {
    btn.addEventListener('click', () => toggleFixedBillPaid(btn.dataset.paybill));
  });
}

function renderTransactionItemHTML(tx, hourlyRate, discrete) {
  const cat = getCategoryById(tx.category, tx.type);
  const method = getPaymentMethodById(tx.method);
  const sign = tx.type === 'income' ? '+' : '-';
  const workTxt = tx.type === 'expense' ? formatWorkHours(tx.amount, hourlyRate) : 'Entrada no mês';
  const instBadge =
    (tx.installmentTotal || 1) > 1
      ? `<span class="tx-badge inst">${tx.installmentIndex}/${tx.installmentTotal}x</span>`
      : '';

  return `
    <div class="tx-item" data-txid="${tx.id}" role="button" tabindex="0">
      <div class="tx-icon-box" style="background:${cat.color}22; color:${cat.color}">
        ${cat.icon}
      </div>
      <div class="tx-body">
        <div class="tx-title">${escapeHtml(tx.description || cat.name)}</div>
        <div class="tx-meta">
          <span>${escapeHtml(cat.name)}</span>
          <span class="tx-badge">${method.icon} ${method.short}</span>
          ${instBadge}
          <span>• ${formatDateRelative(tx.date)}</span>
        </div>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${tx.type}">${sign} ${formatBRL(tx.amount, discrete)}</span>
        ${workTxt ? `<small class="tx-work-sub">${workTxt}</small>` : ''}
      </div>
    </div>
  `;
}

function renderRecentTransactions(snap, discrete) {
  const host = $('dashboardRecentList');
  if (!host) return;

  const recent = snap.monthTxs.slice(0, 6);
  if (!recent.length) {
    host.innerHTML = `
      <div class="empty-chart-box">
        <p>Nenhuma compra lançada em ${formatMonthLabel(ui.activeMonth)}. Toque no botão <strong>＋</strong> para registrar em segundos!</p>
      </div>
    `;
    return;
  }

  host.innerHTML = recent.map((tx) => renderTransactionItemHTML(tx, snap.hourlyRate, discrete)).join('');
  bindTransactionRowClicks(host);
}

function bindTransactionRowClicks(container) {
  container.querySelectorAll('[data-txid]').forEach((row) => {
    row.addEventListener('click', () => {
      const tx = (appState.transactions || []).find((t) => t.id === row.dataset.txid);
      if (tx) openQuickEntryModal(tx, true);
    });
  });
}

// ============================================================================
// VIEW 2: EXTRATO COMPLETO & FILTROS
// ============================================================================
function populateFilterSelects() {
  const catSel = $('txCategoryFilter');
  const metSel = $('txMethodFilter');
  if (catSel && catSel.options.length <= 1) {
    EXPENSE_CATEGORIES.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.icon} ${c.name}`;
      catSel.appendChild(opt);
    });
    INCOME_CATEGORIES.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.icon} ${c.name}`;
      catSel.appendChild(opt);
    });
  }
  if (metSel && metSel.options.length <= 1) {
    PAYMENT_METHODS.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.icon} ${m.name}`;
      metSel.appendChild(opt);
    });
  }

  const billCat = $('inpBillCategory');
  if (billCat && billCat.options.length === 0) {
    EXPENSE_CATEGORIES.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.icon} ${c.name}`;
      billCat.appendChild(opt);
    });
  }
}

function renderTransactionsView(snap, discrete) {
  populateFilterSelects();
  $('txCategoryFilter').value = ui.txFilterCategory;
  $('txMethodFilter').value = ui.txFilterMethod;
  document.querySelectorAll('#txTypePills .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.txtype === ui.txFilterType);
  });

  const q = ui.txSearch.trim().toLowerCase();
  const filtered = snap.monthTxs.filter((tx) => {
    if (ui.txFilterType !== 'all' && tx.type !== ui.txFilterType) return false;
    if (ui.txFilterCategory !== 'all' && tx.category !== ui.txFilterCategory) return false;
    if (ui.txFilterMethod !== 'all' && tx.method !== ui.txFilterMethod) return false;
    if (q) {
      const cat = getCategoryById(tx.category, tx.type);
      const hay = `${tx.description || ''} ${cat.name} ${tx.amount}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sumIn = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
  const sumOut = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);

  $('txFilterCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'lançamento' : 'lançamentos'}`;
  $('txFilterIn').textContent = `+ ${formatBRL(sumIn, discrete)}`;
  $('txFilterOut').textContent = `- ${formatBRL(sumOut, discrete)}`;

  const host = $('fullTransactionsList');
  if (!filtered.length) {
    host.innerHTML = `
      <div class="bento-card glass-panel empty-chart-box">
        <p>Nenhum lançamento encontrado com os filtros selecionados em ${formatMonthLabel(ui.activeMonth)}.</p>
      </div>
    `;
    return;
  }

  // Agrupar por data
  const groups = new Map();
  for (const tx of filtered) {
    if (!groups.has(tx.date)) groups.set(tx.date, []);
    groups.get(tx.date).push(tx);
  }

  const html = [];
  for (const [dateStr, items] of groups.entries()) {
    const dayTotal = items.reduce((acc, t) => acc + (t.type === 'expense' ? -t.amount : t.amount), 0);
    html.push(`
      <div class="tx-day-group">
        <div class="tx-day-header">
          <span>${formatDateRelative(dateStr)} (${dateStr.split('-').reverse().slice(0, 2).join('/')})</span>
          <span>${dayTotal < 0 ? '-' : '+'} ${formatBRL(Math.abs(dayTotal), discrete)}</span>
        </div>
        ${items.map((tx) => renderTransactionItemHTML(tx, snap.hourlyRate, discrete)).join('')}
      </div>
    `);
  }

  host.innerHTML = html.join('');
  bindTransactionRowClicks(host);
}

// ============================================================================
// VIEW 3: SALÁRIO, CONTAS FIXAS, CARTÕES, METAS & TETOS DE CATEGORIA
// ============================================================================
function renderSalaryPlanningView(snap, discrete) {
  const sal = appState.salary;
  if (document.activeElement !== $('inpSalaryBase')) $('inpSalaryBase').value = sal.baseNet || '';
  if (document.activeElement !== $('inpSalaryAdvance')) $('inpSalaryAdvance').value = sal.advanceAmount || '';
  if (document.activeElement !== $('inpSalaryVR')) $('inpSalaryVR').value = sal.benefitVR || '';
  if (document.activeElement !== $('inpSalaryPayday')) $('inpSalaryPayday').value = sal.payday || 5;
  if (document.activeElement !== $('inpSalaryHours')) $('inpSalaryHours').value = sal.workHours || 220;
  $('chkIncludeVR').checked = sal.includeBenefitInTotal !== false;

  updateSalaryCalcPreview();

  // Contas Fixas
  $('fixedSummaryStrip').innerHTML = `
    <span>Total Fixas: <strong>${formatBRL(snap.totalFixed, discrete)}</strong></span>
    <span>Pago: <strong style="color:#34d399">${formatBRL(snap.fixedPaidTotal, discrete)}</strong> • Pendente: <strong style="color:#fbbf24">${formatBRL(snap.fixedPendingTotal, discrete)}</strong></span>
  `;

  const fixedHost = $('fixedBillsContainer');
  if (!snap.fixedBillsDetailed.length) {
    fixedHost.innerHTML = `<p class="card-sub">Cadastre aluguel, energia, internet e assinaturas para o app já descontar automaticamente do seu salário livre.</p>`;
  } else {
    fixedHost.innerHTML = snap.fixedBillsDetailed
      .sort((a, b) => a.dueDay - b.dueDay)
      .map((bill) => {
        const cat = getCategoryById(bill.category, 'expense');
        return `
          <div class="bill-row ${bill.isPaid ? 'paid' : ''}">
            <button type="button" class="bill-check-btn" data-togglebill="${bill.id}" title="Alternar Pago/Pendente neste mês">
              ${bill.isPaid ? '✓' : ''}
            </button>
            <div class="bill-info">
              <strong>${cat.icon} ${escapeHtml(bill.name)}</strong>
              <small>Vence dia ${bill.dueDay} • ${bill.isPaid ? 'Pago neste mês' : 'Pendente'} • <strong>${formatBRL(bill.effectiveAmount, discrete)}</strong></small>
            </div>
            <button type="button" class="bill-del-btn" data-delbill="${bill.id}" title="Remover conta fixa">✕</button>
          </div>
        `;
      })
      .join('');

    fixedHost.querySelectorAll('[data-togglebill]').forEach((b) => {
      b.addEventListener('click', () => toggleFixedBillPaid(b.dataset.togglebill));
    });
    fixedHost.querySelectorAll('[data-delbill]').forEach((b) => {
      b.addEventListener('click', () => deleteFixedBill(b.dataset.delbill));
    });
  }

  // Cartões e Projeção de Parcelas
  const cardsHost = $('cardsListContainer');
  cardsHost.innerHTML = (appState.cards || [])
    .map((card) => {
      const cardMonthSpent = snap.expenseTxs
        .filter((t) => t.method === 'credit' && (t.cardId === card.id || !t.cardId))
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      const usedPct = card.limit > 0 ? Math.min(100, Math.round((cardMonthSpent / card.limit) * 100)) : 0;
      return `
        <div class="credit-card-tile">
          <div>
            <strong>💳 ${escapeHtml(card.name)}</strong>
            <div class="card-sub">Fecha dia ${card.closingDay} • Vence dia ${card.dueDay} • Limite ${formatCompactBRL(card.limit, discrete)}</div>
          </div>
          <div style="text-align:right">
            <strong>${formatBRL(cardMonthSpent, discrete)}</strong>
            <div class="card-sub">${usedPct}% na fatura do mês</div>
          </div>
        </div>
      `;
    })
    .join('');

  $('installmentsChartHost').innerHTML = renderFutureInstallmentsChart(appState, ui.activeMonth, discrete);

  // Metas & Caixinhas
  renderGoalsSection(discrete);

  // Tetos por Categoria
  renderBudgetsGrid(snap, discrete);
}

function updateSalaryCalcPreview() {
  const base = Number($('inpSalaryBase').value || 0);
  const adv = Number($('inpSalaryAdvance').value || 0);
  const vr = Number($('inpSalaryVR').value || 0);
  const incVR = $('chkIncludeVR').checked;
  const hrs = Math.max(1, Number($('inpSalaryHours').value || 220));
  const totalRec = base + adv + (incVR ? vr : 0);
  const hrVal = (base + adv) / hrs;

  $('salaryCalcPreview').innerHTML = `
    <span>Receita Base Mensal: <strong style="color:#34d399">${formatBRL(totalRec)}</strong></span>
    <span>Valor da Sua Hora: <strong style="color:#38bdf8">${formatBRL(hrVal)}/h</strong></span>
  `;
}

function toggleFixedBillPaid(billId) {
  const bill = (appState.fixedBills || []).find((b) => b.id === billId);
  if (!bill) return;
  if (!bill.paidMonths) bill.paidMonths = {};
  const curr = Boolean(bill.paidMonths[ui.activeMonth]?.paid);
  bill.paidMonths[ui.activeMonth] = {
    paid: !curr,
    amount: Number(bill.amount || 0),
    updatedAt: Date.now()
  };
  haptic(15);
  saveAppState(appState);
  renderAll();
  showToast(!curr ? `✅ "${bill.name}" marcada como paga!` : `"${bill.name}" voltou para pendente.`);
}

function deleteFixedBill(billId) {
  const idx = (appState.fixedBills || []).findIndex((b) => b.id === billId);
  if (idx === -1) return;
  const [removed] = appState.fixedBills.splice(idx, 1);
  saveAppState(appState);
  renderAll();
  showToast(`Conta fixa "${removed.name}" removida.`, {
    undoCallback: () => {
      appState.fixedBills.push(removed);
      saveAppState(appState);
      renderAll();
    }
  });
}

function renderGoalsSection(discrete) {
  const host = $('goalsListContainer');
  if (!appState.goals?.length) {
    host.innerHTML = `<p class="card-sub">Crie sua Reserva de Emergência ou metas (viagem, conquista) para guardar uma fatia do salário todo mês.</p>`;
    return;
  }

  host.innerHTML = appState.goals
    .map((g) => {
      const pct = Math.min(100, Math.round(((g.currentAmount || 0) / Math.max(1, g.targetAmount)) * 100));
      return `
        <div class="goal-tile">
          <div class="goal-top">
            <div>
              <strong>${g.icon || '🎯'} ${escapeHtml(g.name)}</strong>
              <div class="card-sub">${formatBRL(g.currentAmount, discrete)} de ${formatBRL(g.targetAmount, discrete)} (${pct}%)</div>
            </div>
            <div class="goal-actions">
              <button type="button" class="chip-action-btn" data-goaladd="${g.id}">+ Guardar</button>
              <button type="button" class="bill-del-btn" data-goaldel="${g.id}" title="Excluir meta">✕</button>
            </div>
          </div>
          <div class="rule-bar-bg">
            <div class="rule-bar-fill" style="width:${pct}%; background:#34d399"></div>
          </div>
        </div>
      `;
    })
    .join('');

  host.querySelectorAll('[data-goaladd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = appState.goals.find((x) => x.id === btn.dataset.goaladd);
      if (!goal) return;
      const valStr = window.prompt(`Quanto deseja guardar na meta "${goal.name}" (R$)?`, '200');
      if (!valStr) return;
      const amount = parseFloat(valStr.replace(',', '.'));
      if (!amount || amount <= 0) return;
      goal.currentAmount = Number(goal.currentAmount || 0) + amount;
      if (!goal.history) goal.history = [];
      goal.history.push({ id: uid('dep'), amount, date: `${ui.activeMonth}-10` });
      saveAppState(appState);
      renderAll();
      showToast(`🎯 +${formatBRL(amount)} guardado em "${goal.name}"!`);
    });
  });

  host.querySelectorAll('[data-goaldel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.goals = appState.goals.filter((x) => x.id !== btn.dataset.goaldel);
      saveAppState(appState);
      renderAll();
    });
  });
}

function renderBudgetsGrid(snap, discrete) {
  const host = $('budgetsGridContainer');
  if (!host) return;

  const spentMap = {};
  snap.categoryBreakdown.forEach((c) => {
    spentMap[c.id] = c.spent;
  });

  host.innerHTML = EXPENSE_CATEGORIES.map((cat) => {
    const cap = Number(appState.budgets?.[cat.id] || 0);
    const spent = Number(spentMap[cat.id] || 0);
    const pct = cap > 0 ? Math.min(100, Math.round((spent / cap) * 100)) : 0;
    const barColor = pct >= 100 ? '#fb7185' : pct >= 80 ? '#fbbf24' : cat.color;

    return `
      <div class="budget-card-item glass-inset">
        <div class="goal-top">
          <span>${cat.icon} <strong>${escapeHtml(cat.name)}</strong></span>
          <input
            type="number"
            min="0"
            step="50"
            class="budget-input-inline"
            data-budgetcat="${cat.id}"
            value="${cap || ''}"
            placeholder="Sem teto"
            title="Definir teto mensal em R$"
          />
        </div>
        <div class="rule-row-top card-sub">
          <span>Gasto: ${formatBRL(spent, discrete)}</span>
          <span>${cap > 0 ? `${pct}% do teto` : 'Livre'}</span>
        </div>
        <div class="rule-bar-bg">
          <div class="rule-bar-fill" style="width:${pct}%; background:${barColor}"></div>
        </div>
      </div>
    `;
  }).join('');

  host.querySelectorAll('[data-budgetcat]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const catId = inp.dataset.budgetcat;
      const val = Math.max(0, Number(inp.value || 0));
      if (!appState.budgets) appState.budgets = {};
      appState.budgets[catId] = val;
      saveAppState(appState);
      renderAll();
      showToast('🛡️ Teto de categoria atualizado!');
    });
  });
}

// ============================================================================
// VIEW 4: CONSULTOR FINANCEIRO GEMINI IA
// ============================================================================
function renderAdvisorView(snap) {
  $('aiContextMonthBadge').textContent = `Contexto ativo: ${formatMonthLabel(snap.monthKey)} • Renda ${formatCompactBRL(snap.totalIncome)}`;

  const savedHost = $('savedReportsList');
  const saved = appState.savedAiReports || [];
  if (!saved.length) {
    savedHost.innerHTML = `<p class="card-sub">Quando pedir uma análise ao Gemini, toque em "Salvar Última Análise" para guardá-la aqui offline.</p>`;
  } else {
    savedHost.innerHTML = saved
      .slice(0, 8)
      .map(
        (rep) => `
        <div class="saved-report-card">
          <div class="goal-top" style="margin-bottom:6px">
            <strong>✨ ${escapeHtml(rep.title)} (${escapeHtml(rep.monthLabel)})</strong>
            <button type="button" class="bill-del-btn" data-delreport="${rep.id}">✕</button>
          </div>
          <div class="ai-saved-body">${renderMarkdownSafe(rep.content)}</div>
        </div>
      `
      )
      .join('');

    savedHost.querySelectorAll('[data-delreport]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.savedAiReports = appState.savedAiReports.filter((r) => r.id !== btn.dataset.delreport);
        saveAppState(appState);
        renderAdvisorView(snap);
      });
    });
  }
}

function appendAiChatBubble(role, contentText, isHtml = false) {
  const stream = $('aiMessagesStream');
  stream.querySelector('.ai-welcome-empty')?.remove();

  const div = document.createElement('div');
  div.className = `ai-msg ${role}`;
  div.innerHTML = isHtml ? contentText : renderMarkdownSafe(contentText);
  stream.appendChild(div);
  stream.scrollTop = stream.scrollHeight;
  return div;
}

async function runGeminiQuery(questionText, presetTitle = 'Consulta Personalizada') {
  if (ui.aiBusy) return;
  if (!geminiConfig.apiKey) {
    openModal('modalGeminiKey');
    showToast('🔑 Adicione sua chave da API Gemini primeiro!');
    return;
  }

  switchView('advisor');
  ui.aiBusy = true;
  $('btnSendAi').disabled = true;

  appendAiChatBubble('user', questionText);
  const loadingBubble = appendAiChatBubble(
    'assistant',
    '<p class="ai-md-p">✨ <strong>Analisando seus gastos, salário e ritmo diário com o Gemini...</strong></p>',
    true
  );

  try {
    const snap = computeMonthSnapshot(appState, ui.activeMonth);
    const { text, modelUsed } = await askGeminiAdvisor({
      apiKey: geminiConfig.apiKey,
      model: geminiConfig.model,
      state: appState,
      snapshot: snap,
      userQuestion: questionText,
      chatHistory: ui.aiChatHistory
    });

    ui.aiChatHistory.push({ role: 'user', text: questionText, title: presetTitle });
    ui.aiChatHistory.push({ role: 'assistant', text, title: presetTitle, modelUsed });

    loadingBubble.innerHTML = renderMarkdownSafe(text);
    $('aiMessagesStream').scrollTop = $('aiMessagesStream').scrollHeight;
  } catch (err) {
    loadingBubble.innerHTML = `<p class="ai-md-p" style="color:#fda4af">⚠️ <strong>Não foi possível concluir a análise:</strong> ${escapeHtml(err.message)}</p>`;
  } finally {
    ui.aiBusy = false;
    $('btnSendAi').disabled = false;
  }
}

// ============================================================================
// MODAL DE LANÇAMENTO ULTRARRÁPIDO (TECLADO GLASS + VOZ + FOTO CUPOM IA)
// ============================================================================
function openQuickEntryModal(prefill = {}, isEditing = false) {
  if (isEditing && prefill.id) {
    ui.entry = {
      editingId: prefill.id,
      type: prefill.type || 'expense',
      cents: Math.round(Number(prefill.amount || 0) * 100),
      category: prefill.category || 'mercado',
      method: prefill.method || 'pix',
      cardId: prefill.cardId || appState.cards?.[0]?.id || 'card_principal',
      installments: 1,
      description: prefill.description || '',
      date: prefill.date || getTodayISO()
    };
    $('quickModalTitle').textContent = '✏️ Editar Lançamento';
    $('btnDeleteTxModal').classList.remove('hidden');
  } else {
    const defaultDate =
      ui.activeMonth === getCurrentMonthKey()
        ? getTodayISO()
        : `${ui.activeMonth}-10`;

    ui.entry = {
      editingId: null,
      type: prefill.type || 'expense',
      cents: prefill.amount ? Math.round(Number(prefill.amount) * 100) : 0,
      category: prefill.category || (prefill.type === 'income' ? 'salario_extra' : 'mercado'),
      method: prefill.method || 'pix',
      cardId: appState.cards?.[0]?.id || 'card_principal',
      installments: prefill.installments || 1,
      description: prefill.description || '',
      date: prefill.date || defaultDate
    };
    $('quickModalTitle').textContent = '⚡ Novo Lançamento Rápido';
    $('btnDeleteTxModal').classList.add('hidden');
  }

  $('inpNaturalSmart').value = '';
  syncQuickModalUI();
  openModal('modalQuickEntry');
}

function syncQuickModalUI() {
  const e = ui.entry;
  const amountFloat = e.cents / 100;

  $('btnTypeExpense').classList.toggle('active', e.type === 'expense');
  $('btnTypeIncome').classList.toggle('active', e.type === 'income');

  $('entryAmountDisplay').value = amountFloat.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  // Equivalente em horas de trabalho
  const snap = computeMonthSnapshot(appState, ui.activeMonth);
  if (e.type === 'expense' && amountFloat > 0 && snap.hourlyRate > 0) {
    $('entryWorkHoursHint').textContent = `⏱️ Equivale a ${formatWorkHours(amountFloat, snap.hourlyRate)}`;
  } else if (e.type === 'income' && amountFloat > 0) {
    $('entryWorkHoursHint').textContent = `💰 Somará +${formatBRL(amountFloat)} na receita do mês`;
  } else {
    $('entryWorkHoursHint').textContent = 'Digite os números (ex: 3490 = R$ 34,90)';
  }

  // Preview de parcelas
  if (e.type === 'expense' && e.method === 'credit' && e.installments > 1 && amountFloat > 0) {
    const perInst = amountFloat / e.installments;
    $('entryInstallmentPreview').textContent = `${e.installments}x de ${formatBRL(perInst)}`;
  } else {
    $('entryInstallmentPreview').textContent = '';
  }

  // Categorias
  const cats = e.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (!cats.some((c) => c.id === e.category)) {
    e.category = cats[0].id;
  }

  $('entryCategoryChips').innerHTML = cats
    .map(
      (c) => `
      <button type="button" class="choice-chip ${c.id === e.category ? 'selected' : ''}" data-pickcat="${c.id}">
        <span>${c.icon}</span><span>${escapeHtml(c.name)}</span>
      </button>
    `
    )
    .join('');

  $('entryCategoryChips').querySelectorAll('[data-pickcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic(8);
      ui.entry.category = btn.dataset.pickcat;
      syncQuickModalUI();
    });
  });

  // Formas de Pagamento
  $('entryMethodChips').innerHTML = PAYMENT_METHODS.map(
    (m) => `
      <button type="button" class="choice-chip ${m.id === e.method ? 'selected' : ''}" data-pickmethod="${m.id}">
        <span>${m.icon}</span><span>${escapeHtml(m.short)}</span>
      </button>
    `
  ).join('');

  $('entryMethodChips').querySelectorAll('[data-pickmethod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic(8);
      ui.entry.method = btn.dataset.pickmethod;
      syncQuickModalUI();
    });
  });

  // Opções de Cartão e Parcelas (apenas em Saída + Crédito + Novo lançamento)
  const showCreditOpts = e.type === 'expense' && e.method === 'credit' && !e.editingId;
  $('creditOptionsRow').classList.toggle('hidden', !showCreditOpts);

  if (showCreditOpts) {
    const cardSel = $('entryCardSelect');
    cardSel.innerHTML = (appState.cards || [])
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
      .join('');
    cardSel.value = e.cardId;
    $('entryInstallmentsSelect').value = String(e.installments || 1);
  }

  if (document.activeElement !== $('entryDescription')) {
    $('entryDescription').value = e.description;
  }
  if (document.activeElement !== $('entryDate')) {
    $('entryDate').value = e.date;
  }
}

function handleNumpadDigit(key) {
  haptic(10);
  if (key === 'BACK') {
    ui.entry.cents = Math.floor(ui.entry.cents / 10);
  } else if (key === '00') {
    if (ui.entry.cents <= 9999999) ui.entry.cents = ui.entry.cents * 100;
  } else {
    const digit = parseInt(key, 10);
    if (!Number.isNaN(digit) && ui.entry.cents <= 99999999) {
      ui.entry.cents = ui.entry.cents * 10 + digit;
    }
  }
  syncQuickModalUI();
}

function saveQuickEntry() {
  const e = ui.entry;
  e.description = $('entryDescription').value.trim();
  e.date = $('entryDate').value || getTodayISO();

  const totalAmount = Number((e.cents / 100).toFixed(2));
  if (totalAmount <= 0) {
    showToast('⚠️ Informe um valor maior que R$ 0,00.');
    return;
  }

  const catObj = getCategoryById(e.category, e.type);
  const finalDesc = e.description || catObj.name;
  const baseMonthKey = e.date.slice(0, 7);

  if (e.editingId) {
    const existing = appState.transactions.find((t) => t.id === e.editingId);
    if (existing) {
      existing.type = e.type;
      existing.amount = totalAmount;
      existing.category = e.category;
      existing.method = e.method;
      existing.description = finalDesc;
      existing.date = e.date;
      existing.monthKey = baseMonthKey;
    }
    saveAppState(appState);
    closeModal('modalQuickEntry');
    renderAll();
    showToast('✅ Lançamento atualizado!');
    return;
  }

  // Novo lançamento (com suporte a parcelamento automático nos meses seguintes!)
  const instCount = e.type === 'expense' && e.method === 'credit' ? Math.max(1, parseInt($('entryInstallmentsSelect').value || '1', 10)) : 1;
  const selectedCardId = $('entryCardSelect')?.value || appState.cards?.[0]?.id || 'card_principal';
  const createdIds = [];

  if (instCount === 1) {
    const newTx = {
      id: uid('tx'),
      type: e.type,
      amount: totalAmount,
      category: e.category,
      method: e.method,
      cardId: e.method === 'credit' ? selectedCardId : undefined,
      description: finalDesc,
      date: e.date,
      monthKey: baseMonthKey,
      createdAt: Date.now()
    };
    appState.transactions.push(newTx);
    createdIds.push(newTx.id);
  } else {
    const groupId = uid('grp');
    const basePart = Math.floor((totalAmount / instCount) * 100) / 100;
    let sumCreated = 0;

    for (let i = 0; i < instCount; i++) {
      const partVal = i === instCount - 1 ? Number((totalAmount - sumCreated).toFixed(2)) : basePart;
      sumCreated += partVal;

      const targetMonth = shiftMonthKey(baseMonthKey, i);
      const dayPart = e.date.slice(8, 10) || '10';
      const instDate = i === 0 ? e.date : `${targetMonth}-${dayPart}`;

      const instTx = {
        id: uid('tx'),
        groupId,
        type: 'expense',
        amount: partVal,
        totalPurchase: totalAmount,
        installmentIndex: i + 1,
        installmentTotal: instCount,
        category: e.category,
        method: 'credit',
        cardId: selectedCardId,
        description: finalDesc,
        date: instDate,
        monthKey: targetMonth,
        createdAt: Date.now() + i
      };
      appState.transactions.push(instTx);
      createdIds.push(instTx.id);
    }
  }

  haptic(20);
  ui.activeMonth = baseMonthKey;
  saveAppState(appState);
  closeModal('modalQuickEntry');
  renderAll();

  const msg =
    instCount > 1
      ? `💳 ${finalDesc}: ${instCount}x de ${formatBRL(totalAmount / instCount)} lançado!`
      : `✅ ${finalDesc}: ${formatBRL(totalAmount)} registrado!`;

  showToast(msg, {
    undoCallback: () => {
      appState.transactions = appState.transactions.filter((t) => !createdIds.includes(t.id));
      saveAppState(appState);
      renderAll();
      showToast('↩️ Lançamento desfeito.');
    }
  });
}

function deleteCurrentEditingTx() {
  const id = ui.entry.editingId;
  if (!id) return;
  const target = appState.transactions.find((t) => t.id === id);
  if (!target) return;

  let removedList = [];
  if (target.groupId && (target.installmentTotal || 1) > 1) {
    const removeAll = window.confirm(
      `Esta compra faz parte de um parcelamento (${target.installmentIndex}/${target.installmentTotal}x). Deseja excluir TODAS as parcelas desta compra? (Cancelar exclui apenas esta parcela)`
    );
    if (removeAll) {
      removedList = appState.transactions.filter((t) => t.groupId === target.groupId);
      appState.transactions = appState.transactions.filter((t) => t.groupId !== target.groupId);
    } else {
      removedList = [target];
      appState.transactions = appState.transactions.filter((t) => t.id !== id);
    }
  } else {
    removedList = [target];
    appState.transactions = appState.transactions.filter((t) => t.id !== id);
  }

  saveAppState(appState);
  closeModal('modalQuickEntry');
  renderAll();
  showToast('🗑️ Lançamento excluído.', {
    undoCallback: () => {
      appState.transactions.push(...removedList);
      saveAppState(appState);
      renderAll();
    }
  });
}

function applySmartParsedObject(parsed) {
  if (!parsed) return;
  if (parsed.type) ui.entry.type = parsed.type;
  if (parsed.amount > 0) ui.entry.cents = Math.round(Number(parsed.amount) * 100);
  if (parsed.category) ui.entry.category = parsed.category;
  if (parsed.method) ui.entry.method = parsed.method;
  if (parsed.installments > 1) {
    ui.entry.method = 'credit';
    ui.entry.installments = parsed.installments;
  }
  if (parsed.description) {
    ui.entry.description = parsed.description;
    $('entryDescription').value = parsed.description;
  }
  if (parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) {
    ui.entry.date = parsed.date;
    $('entryDate').value = parsed.date;
  }
  syncQuickModalUI();
}

function startVoiceRecognition() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast('🎙️ Ditado por voz não suportado neste navegador. Digite na barra inteligente!');
    $('inpNaturalSmart')?.focus();
    return;
  }

  const btn = $('btnVoiceCapture');
  const rec = new SpeechRec();
  rec.lang = 'pt-BR';
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  btn.classList.add('recording');
  showToast('🎙️ Pode falar! Ex: "Mercado 154,90 no crédito em 2 vezes"');

  rec.onresult = (ev) => {
    const transcript = ev.results?.[0]?.[0]?.transcript || '';
    $('inpNaturalSmart').value = transcript;
    const parsed = parseQuickNaturalText(transcript);
    applySmartParsedObject(parsed);
    showToast(`✨ Entendido: "${transcript}"`);
  };

  rec.onerror = () => {
    showToast('⚠️ Não foi possível ouvir o áudio. Tente novamente.');
  };

  rec.onend = () => {
    btn.classList.remove('recording');
  };

  rec.start();
}

async function handleReceiptFileSelected(file) {
  if (!file) return;
  if (!geminiConfig.apiKey) {
    closeModal('modalQuickEntry');
    openModal('modalGeminiKey');
    showToast('🔑 Configure sua chave Gemini para ler fotos de cupom fiscal!');
    return;
  }

  showToast('📷 Lendo cupom fiscal com Gemini Vision...');
  try {
    const extracted = await scanReceiptWithGemini({
      apiKey: geminiConfig.apiKey,
      model: geminiConfig.model,
      file
    });
    applySmartParsedObject(extracted);
    showToast('✨ Cupom lido e preenchido automaticamente! Confira e salve.');
  } catch (err) {
    showToast(`⚠️ Erro ao ler cupom: ${err.message}`);
  }
}

function renderPastDescriptionsDatalist() {
  const dl = $('pastDescriptionsList');
  if (!dl) return;
  const unique = [...new Set((appState.transactions || []).map((t) => t.description).filter(Boolean))].slice(0, 30);
  dl.innerHTML = unique.map((d) => `<option value="${escapeHtml(d)}"></option>`).join('');
}

// ============================================================================
// REGISTRO DE EVENTOS E INICIALIZAÇÃO
// ============================================================================
function wireEvents() {
  // Navegação Sidebar Tablet + Dock Mobile + Atalhos Internos
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.nav));
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto));
  });

  $('btnHeaderSettings')?.addEventListener('click', () => switchView('settings'));
  $('btnHeaderGemini')?.addEventListener('click', () => {
    if (!geminiConfig.apiKey) openModal('modalGeminiKey');
    else switchView('advisor');
  });

  // Seletor de Mês
  $('btnPrevMonth')?.addEventListener('click', () => {
    ui.activeMonth = shiftMonthKey(ui.activeMonth, -1);
    renderAll();
  });
  $('btnNextMonth')?.addEventListener('click', () => {
    ui.activeMonth = shiftMonthKey(ui.activeMonth, 1);
    renderAll();
  });
  $('btnCurrentMonth')?.addEventListener('click', () => {
    ui.activeMonth = getCurrentMonthKey();
    renderAll();
  });

  // Modo Discreto (Privacidade em público)
  $('btnToggleDiscrete')?.addEventListener('click', () => {
    appState.discreteMode = !appState.discreteMode;
    saveAppState(appState, { skipCloud: true });
    renderAll();
  });

  // Botões de Abrir Lançamento Rápido
  $('btnMobileFabAdd')?.addEventListener('click', () => openQuickEntryModal());
  $('btnSidebarQuickAdd')?.addEventListener('click', () => openQuickEntryModal());
  $('btnOpenFullQuickModal')?.addEventListener('click', () => openQuickEntryModal());
  $('btnTxNewEntry')?.addEventListener('click', () => openQuickEntryModal());
  $('btnAddExtraIncome')?.addEventListener('click', () => openQuickEntryModal({ type: 'income', category: 'salario_extra' }));

  // Onboarding e Atalho Salário
  $('btnOnboardSalary')?.addEventListener('click', () => {
    switchView('salary');
    setTimeout(() => $('inpSalaryBase')?.focus(), 150);
  });
  $('btnHeroSalaryShortcut')?.addEventListener('click', () => switchView('salary'));

  const loadDemoHandler = () => {
    const demo = createDemoDataset();
    appState = {
      ...appState,
      ...demo
    };
    saveAppState(appState);
    renderAll();
    showToast('✨ Dados de exemplo carregados! Explore gráficos e peça análises na aba Gemini IA.');
  };
  $('btnLoadDemoBanner')?.addEventListener('click', loadDemoHandler);
  $('btnSettingsLoadDemo')?.addEventListener('click', loadDemoHandler);

  // Fechamento de Modais
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  // Eventos internos do Modal de Lançamento Rápido
  $('btnTypeExpense')?.addEventListener('click', () => {
    ui.entry.type = 'expense';
    ui.entry.category = 'mercado';
    syncQuickModalUI();
  });
  $('btnTypeIncome')?.addEventListener('click', () => {
    ui.entry.type = 'income';
    ui.entry.category = 'salario_extra';
    syncQuickModalUI();
  });

  $('btnClearAmount')?.addEventListener('click', () => {
    ui.entry.cents = 0;
    syncQuickModalUI();
  });

  $('quickNumpad')?.querySelectorAll('[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => handleNumpadDigit(btn.dataset.key));
  });

  $('quickNumpad')?.querySelectorAll('[data-addcents]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic(10);
      ui.entry.cents += parseInt(btn.dataset.addcents, 10);
      syncQuickModalUI();
    });
  });

  $('btnToggleNumpadCompact')?.addEventListener('click', () => {
    $('quickNumpad')?.classList.toggle('collapsed');
  });

  $('entryInstallmentsSelect')?.addEventListener('change', (ev) => {
    ui.entry.installments = parseInt(ev.target.value, 10) || 1;
    syncQuickModalUI();
  });

  $('entryCardSelect')?.addEventListener('change', (ev) => {
    ui.entry.cardId = ev.target.value;
  });

  $('btnApplyNaturalText')?.addEventListener('click', () => {
    const raw = $('inpNaturalSmart').value;
    const parsed = parseQuickNaturalText(raw);
    if (!parsed) {
      showToast('Digite algo como: "Mercado 135,90 crédito 2x"');
      return;
    }
    applySmartParsedObject(parsed);
    showToast('✨ Campos preenchidos automaticamente!');
  });

  $('inpNaturalSmart')?.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      $('btnApplyNaturalText').click();
    }
  });

  $('btnVoiceCapture')?.addEventListener('click', startVoiceRecognition);
  $('inpReceiptPhoto')?.addEventListener('change', (ev) => {
    const file = ev.target.files?.[0];
    if (file) handleReceiptFileSelected(file);
    ev.target.value = '';
  });

  $('btnSaveEntry')?.addEventListener('click', saveQuickEntry);
  $('btnDeleteTxModal')?.addEventListener('click', deleteCurrentEditingTx);

  // Suporte a teclado físico quando o Modal de Lançamento Rápido estiver aberto (Tablet c/ capa teclado ou PC)
  window.addEventListener('keydown', (ev) => {
    const quickOpen = !$('modalQuickEntry').classList.contains('hidden');
    if (!quickOpen) {
      if (ev.key === 'n' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        ev.preventDefault();
        openQuickEntryModal();
      }
      return;
    }

    if (ev.key === 'Escape') {
      closeModal('modalQuickEntry');
      return;
    }

    const activeTag = document.activeElement?.tagName;
    const isTypingField = activeTag === 'INPUT' && document.activeElement.id !== 'entryAmountDisplay';
    if (isTypingField || activeTag === 'SELECT' || activeTag === 'TEXTAREA') return;

    if (/^[0-9]$/.test(ev.key)) {
      ev.preventDefault();
      handleNumpadDigit(ev.key);
    } else if (ev.key === 'Backspace') {
      ev.preventDefault();
      handleNumpadDigit('BACK');
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      saveQuickEntry();
    }
  });

  // Filtros do Extrato
  $('txSearchInput')?.addEventListener('input', (ev) => {
    ui.txSearch = ev.target.value;
    renderAll();
  });
  document.querySelectorAll('#txTypePills .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.txFilterType = btn.dataset.txtype;
      renderAll();
    });
  });
  $('txCategoryFilter')?.addEventListener('change', (ev) => {
    ui.txFilterCategory = ev.target.value;
    renderAll();
  });
  $('txMethodFilter')?.addEventListener('change', (ev) => {
    ui.txFilterMethod = ev.target.value;
    renderAll();
  });

  // Formulário do Salário
  ['inpSalaryBase', 'inpSalaryAdvance', 'inpSalaryVR', 'inpSalaryHours', 'chkIncludeVR'].forEach((id) => {
    $(id)?.addEventListener('input', updateSalaryCalcPreview);
    $(id)?.addEventListener('change', updateSalaryCalcPreview);
  });

  $('salaryForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    appState.salary = {
      ...appState.salary,
      baseNet: Math.max(0, Number($('inpSalaryBase').value || 0)),
      advanceAmount: Math.max(0, Number($('inpSalaryAdvance').value || 0)),
      benefitVR: Math.max(0, Number($('inpSalaryVR').value || 0)),
      payday: Math.min(31, Math.max(1, Number($('inpSalaryPayday').value || 5))),
      workHours: Math.max(1, Number($('inpSalaryHours').value || 220)),
      includeBenefitInTotal: $('chkIncludeVR').checked
    };
    saveAppState(appState);
    renderAll();
    showToast('💰 Salário e cálculo de hora trabalhada salvos!');
  });

  // Contas Fixas, Cartões e Metas Modais
  $('btnOpenFixedModal')?.addEventListener('click', () => openModal('modalFixedBill'));
  $('btnQuickAddBill')?.addEventListener('click', () => openModal('modalFixedBill'));

  $('fixedBillForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('inpBillName').value.trim();
    const amount = Number($('inpBillAmount').value || 0);
    const dueDay = Math.min(31, Math.max(1, Number($('inpBillDueDay').value || 10)));
    const category = $('inpBillCategory').value || 'moradia';
    if (!name || amount <= 0) return;

    appState.fixedBills.push({
      id: uid('bill'),
      name,
      amount,
      dueDay,
      category,
      active: true,
      paidMonths: {}
    });
    $('fixedBillForm').reset();
    closeModal('modalFixedBill');
    saveAppState(appState);
    renderAll();
    showToast(`📌 Conta fixa "${name}" adicionada!`);
  });

  $('btnOpenGoalModal')?.addEventListener('click', () => openModal('modalGoal'));
  $('goalForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('inpGoalName').value.trim();
    const icon = $('inpGoalIcon').value || '🛡️';
    const targetAmount = Number($('inpGoalTarget').value || 0);
    const currentAmount = Number($('inpGoalInitial').value || 0);
    if (!name || targetAmount <= 0) return;

    appState.goals.push({
      id: uid('goal'),
      name,
      icon,
      targetAmount,
      currentAmount,
      history: currentAmount > 0 ? [{ id: uid('dep'), amount: currentAmount, date: getTodayISO() }] : []
    });
    $('goalForm').reset();
    closeModal('modalGoal');
    saveAppState(appState);
    renderAll();
    showToast(`🎯 Meta "${name}" criada!`);
  });

  $('btnOpenCardModal')?.addEventListener('click', () => openModal('modalCard'));
  $('cardForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('inpCardName').value.trim();
    const limit = Number($('inpCardLimit').value || 0);
    const closingDay = Number($('inpCardClosing').value || 25);
    const dueDay = Number($('inpCardDue').value || 5);
    if (!name) return;

    appState.cards.push({
      id: uid('card'),
      name,
      color: '#8b5cf6',
      limit,
      closingDay,
      dueDay
    });
    $('cardForm').reset();
    closeModal('modalCard');
    saveAppState(appState);
    renderAll();
    showToast(`💳 Cartão "${name}" salvo!`);
  });

  // Consultor Gemini IA & Configuração da Chave
  const openGeminiCfg = () => {
    $('inpGeminiApiKey').value = geminiConfig.apiKey || '';
    $('geminiTestFeedback').classList.add('hidden');
    openModal('modalGeminiKey');
  };
  $('btnOpenGeminiModal')?.addEventListener('click', openGeminiCfg);
  $('btnSettingsOpenGemini')?.addEventListener('click', openGeminiCfg);

  $('chkShowGeminiKey')?.addEventListener('change', (ev) => {
    $('inpGeminiApiKey').type = ev.target.checked ? 'text' : 'password';
  });

  $('geminiModelSelect')?.addEventListener('change', (ev) => {
    geminiConfig.model = ev.target.value;
    saveGeminiConfig(geminiConfig);
  });

  $('btnTestGeminiKey')?.addEventListener('click', async () => {
    const key = $('inpGeminiApiKey').value.trim();
    const fb = $('geminiTestFeedback');
    fb.classList.remove('hidden', 'error');
    fb.textContent = 'Testando conexão com Google Gemini...';
    try {
      const res = await testGeminiConnection(key, geminiConfig.model);
      fb.textContent = `✅ Conectado com sucesso (${res.modelUsed}): "${res.text}"`;
    } catch (err) {
      fb.classList.add('error');
      fb.textContent = `❌ ${err.message}`;
    }
  });

  $('btnSaveGeminiKey')?.addEventListener('click', () => {
    geminiConfig.apiKey = $('inpGeminiApiKey').value.trim();
    saveGeminiConfig(geminiConfig);
    closeModal('modalGeminiKey');
    renderAll();
    showToast(geminiConfig.apiKey ? '🔑 Chave da API Gemini salva neste aparelho!' : 'Chave Gemini removida.');
  });

  $('aiPresetsGrid')?.querySelectorAll('[data-aipreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = AI_PRESET_PROMPTS[btn.dataset.aipreset];
      if (preset) runGeminiQuery(preset.prompt, preset.title);
    });
  });

  $('aiChatForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = $('aiCustomInput').value.trim();
    if (!q) return;
    $('aiCustomInput').value = '';
    runGeminiQuery(q, 'Pergunta ao Consultor');
  });

  $('btnClearAiChat')?.addEventListener('click', () => {
    ui.aiChatHistory = [];
    $('aiMessagesStream').innerHTML = `
      <div class="ai-welcome-empty">
        <p>Conversa limpa! Toque em um cartão acima ou envie uma nova pergunta sobre seu mês.</p>
      </div>
    `;
  });

  $('btnSaveLastAiReport')?.addEventListener('click', () => {
    const lastAssistant = [...ui.aiChatHistory].reverse().find((m) => m.role === 'assistant');
    if (!lastAssistant) {
      showToast('Gere uma análise primeiro para salvá-la!');
      return;
    }
    if (!appState.savedAiReports) appState.savedAiReports = [];
    appState.savedAiReports.unshift({
      id: uid('rep'),
      title: lastAssistant.title || 'Análise Financeira',
      monthLabel: formatMonthLabel(ui.activeMonth),
      content: lastAssistant.text,
      savedAt: Date.now()
    });
    saveAppState(appState);
    renderAll();
    showToast('📌 Análise salva no seu histórico offline!');
  });

  // Exportação, Importação, Sync Nuvem e Reset
  $('btnExportJson')?.addEventListener('click', () => {
    exportBackupJSON(appState);
    showToast('📦 Backup JSON baixado!');
  });

  $('inpImportJson')?.addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importBackupJSON(file);
      appState = imported;
      saveAppState(appState);
      renderAll();
      showToast('✅ Backup restaurado com sucesso!');
    } catch (err) {
      showToast(`⚠️ Erro ao importar: ${err.message}`);
    }
    ev.target.value = '';
  });

  $('btnExportCsvView')?.addEventListener('click', () => {
    exportTransactionsCSV(appState, ui.activeMonth);
    showToast('📊 Planilha CSV do mês exportada!');
  });
  $('btnExportCsvAll')?.addEventListener('click', () => {
    exportTransactionsCSV(appState, null);
    showToast('📊 Extrato completo exportado em CSV!');
  });

  $('btnConnectCloud')?.addEventListener('click', async () => {
    try {
      const syncCode = $('inpCloudCode').value.trim();
      const firebaseConfig = parseFirebaseConfigInput($('inpFirebaseConfig').value);
      showToast('☁️ Conectando sincronização em tempo real...');
      await connectCloudSync({
        firebaseConfig,
        syncCode,
        currentState: appState,
        onRemoteUpdate: (remoteState) => {
          appState = { ...appState, ...remoteState };
          saveAppState(appState, { skipCloud: true });
          renderAll();
          showToast('☁️ Dados sincronizados em tempo real!');
        },
        onStatusChange: (connected, code) => {
          $('cloudSyncStatusBadge').textContent = connected ? `Ativo (${code})` : 'Offline / Local';
        }
      });
      showToast('✅ Sincronização Celular ↔ Tablet ativa!');
    } catch (err) {
      showToast(`⚠️ Falha ao conectar: ${err.message}`);
    }
  });

  $('btnDisconnectCloud')?.addEventListener('click', () => {
    disconnectCloudSync(() => {
      $('cloudSyncStatusBadge').textContent = 'Offline / Local';
    });
    saveCloudConfig(null);
    showToast('Sincronização em nuvem desconectada.');
  });

  $('btnResetAllData')?.addEventListener('click', () => {
    const ok = window.confirm('Tem certeza que deseja apagar todos os lançamentos e configurações deste aparelho? (Faça um Backup JSON antes se desejar)');
    if (!ok) return;
    appState = createInitialState();
    saveAppState(appState);
    renderAll();
    showToast('🗑️ Dados locais zerados.');
  });
}

async function initApp() {
  populateFilterSelects();
  wireEvents();

  // Restaurar sincronização Firebase se já configurada anteriormente
  const savedCloud = loadCloudConfig();
  if (savedCloud?.firebaseConfig && savedCloud?.syncCode) {
    $('inpCloudCode').value = savedCloud.syncCode;
    $('inpFirebaseConfig').value = JSON.stringify(savedCloud.firebaseConfig, null, 2);
    connectCloudSync({
      firebaseConfig: savedCloud.firebaseConfig,
      syncCode: savedCloud.syncCode,
      currentState: appState,
      onRemoteUpdate: (remoteState) => {
        appState = { ...appState, ...remoteState };
        saveAppState(appState, { skipCloud: true });
        renderAll();
      },
      onStatusChange: (connected, code) => {
        $('cloudSyncStatusBadge').textContent = connected ? `Ativo (${code})` : 'Offline / Local';
      }
    }).catch(() => {});
  }

  // Suporte a atalhos de ícone PWA (?quick=expense ou ?tab=advisor)
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab')) {
    const t = params.get('tab');
    if (['dashboard', 'transactions', 'salary', 'advisor', 'settings'].includes(t)) {
      ui.activeNav = t;
    }
  }

  switchView(ui.activeNav);

  if (params.get('quick') === 'expense') {
    openQuickEntryModal({ type: 'expense' });
  }

  // Registrar Service Worker para funcionamento offline e instalação PWA em Celular & Tablet
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

initApp();
