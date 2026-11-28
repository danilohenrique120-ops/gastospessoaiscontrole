// ============================================================================
// AURA GLASS FINANÇAS — GRÁFICOS LIQUID GLASS (ESMERALDA, OURO & CARBONO)
// ============================================================================

import { formatBRL, formatCompactBRL, formatShortMonthLabel, shiftMonthKey, computeSixMonthHistory } from './data.js';

export function renderCategoryDonutSVG(snapshot, discrete = false) {
  const items = snapshot.categoryBreakdown.filter((c) => c.spent > 0);
  const total = items.reduce((s, c) => s + c.spent, 0);

  if (total <= 0) {
    return `
      <div class="empty-chart-box">
        <div class="empty-donut-ring"></div>
        <p>Lance sua primeira compra para visualizar a proporção entre Essenciais, Estilo de Vida e Reserva.</p>
      </div>
    `;
  }

  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  const circles = items
    .map((item) => {
      const ratio = item.spent / total;
      const dash = Math.max(1.8, ratio * circumference - 2.2);
      const gap = circumference - dash;
      const dashOffset = -offsetAcc;
      offsetAcc += ratio * circumference;

      return `<circle
        class="donut-segment"
        cx="95" cy="95" r="${radius}"
        fill="transparent"
        stroke="${item.color}"
        stroke-width="20"
        stroke-linecap="round"
        stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
        stroke-dashoffset="${dashOffset.toFixed(2)}"
        data-cat="${item.id}"
      >
        <title>${item.name} (${item.bucketLabel}): ${formatBRL(item.spent, discrete)} (${(ratio * 100).toFixed(1)}%)</title>
      </circle>`;
    })
    .join('');

  return `
    <div class="donut-svg-wrap">
      <svg viewBox="0 0 190 190" class="donut-svg" role="img" aria-label="Gráfico de gastos por categoria">
        <circle cx="95" cy="95" r="${radius}" fill="transparent" stroke="rgba(255,255,255,0.07)" stroke-width="20" />
        <g transform="rotate(-90 95 95)">
          ${circles}
        </g>
      </svg>
      <div class="donut-center-info">
        <span class="donut-center-label">Total Categorias</span>
        <strong class="donut-center-val">${formatCompactBRL(total, discrete)}</strong>
        <span class="donut-center-sub">${items.length} ${items.length === 1 ? 'categoria' : 'categorias'}</span>
      </div>
    </div>
  `;
}

export function renderDailyPaceChartSVG(snapshot, discrete = false) {
  const { dailySeries, daysInMonth, totalIncome, totalFixed, goalsSavedThisMonth } = snapshot;
  const maxDaily = Math.max(50, ...dailySeries.map((d) => d.spent));

  const idealVariablePool = Math.max(100, totalIncome - totalFixed - goalsSavedThisMonth);
  const maxCum = Math.max(idealVariablePool, dailySeries[dailySeries.length - 1]?.cumulative || 0, 100);

  const width = 560;
  const height = 185;
  const padLeft = 12;
  const padRight = 12;
  const padTop = 18;
  const padBottom = 26;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const stepX = chartW / Math.max(1, daysInMonth);
  const barW = Math.max(5, Math.min(13, stepX * 0.62));

  const safePerDay = idealVariablePool / Math.max(1, daysInMonth);

  const bars = dailySeries
    .map((d, idx) => {
      const x = padLeft + idx * stepX + (stepX - barW) / 2;
      const barH = d.spent > 0 ? Math.max(4, (d.spent / maxDaily) * (chartH * 0.78)) : 2;
      const y = padTop + chartH - barH;

      let fill = 'rgba(255,255,255,0.08)';
      if (d.spent > 0) {
        fill = d.spent > safePerDay * 1.6 && totalIncome > 0 ? 'url(#barGold)' : 'url(#barEmerald)';
      }
      const showLabel = d.day === 1 || d.day === 5 || d.day === 10 || d.day === 15 || d.day === 20 || d.day === 25 || d.day === daysInMonth;

      return `
        <g class="daily-bar-group">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="3.5" fill="${fill}">
            <title>Dia ${d.day}: ${formatBRL(d.spent, discrete)} (Acumulado: ${formatBRL(d.cumulative, discrete)})</title>
          </rect>
          ${showLabel ? `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 7}" text-anchor="middle" class="chart-axis-text">${d.day}</text>` : ''}
        </g>
      `;
    })
    .join('');

  const pointsCum = dailySeries
    .map((d, idx) => {
      const cx = padLeft + idx * stepX + stepX / 2;
      const cy = padTop + chartH - (d.cumulative / maxCum) * chartH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  const idealStartX = padLeft + stepX / 2;
  const idealStartY = padTop + chartH;
  const idealEndX = padLeft + (daysInMonth - 1) * stepX + stepX / 2;
  const idealEndY = padTop + chartH - (idealVariablePool / maxCum) * chartH;

  return `
    <div class="svg-chart-container">
      <svg viewBox="0 0 ${width} ${height}" class="pace-svg" preserveAspectRatio="none" role="img" aria-label="Evolução diária de gastos">
        <defs>
          <linearGradient id="barEmerald" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#0D9488" stop-opacity="0.45" />
          </linearGradient>
          <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FBBF24" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#D97706" stop-opacity="0.5" />
          </linearGradient>
        </defs>
        <line x1="${padLeft}" y1="${padTop + chartH}" x2="${width - padRight}" y2="${padTop + chartH}" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
        ${totalIncome > 0 ? `<line x1="${idealStartX.toFixed(1)}" y1="${idealStartY.toFixed(1)}" x2="${idealEndX.toFixed(1)}" y2="${idealEndY.toFixed(1)}" stroke="rgba(16, 185, 129, 0.62)" stroke-width="2" stroke-dasharray="6 4" />` : ''}
        ${bars}
        <polyline fill="none" stroke="#FBBF24" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" points="${pointsCum}" />
      </svg>
      <div class="chart-legend-row">
        <span><i class="legend-dot" style="background:#2DD4BF"></i> Dia Controlado</span>
        <span><i class="legend-dot" style="background:#F59E0B"></i> Dia Elevado</span>
        <span><i class="legend-dot" style="background:#FBBF24"></i> Curva Acumulada</span>
        ${totalIncome > 0 ? `<span><i class="legend-dot" style="background:#10B981"></i> Linha Saudável do Salário</span>` : ''}
      </div>
    </div>
  `;
}

export function renderSalaryAnatomyBar(snapshot, discrete = false) {
  const { totalIncome, totalFixed, variableExpensesTotal, creditSpentMonth, goalsSavedThisMonth, freeBalanceAfterFixed } = snapshot;

  if (totalIncome <= 0) {
    return `
      <div class="anatomy-empty surface-inset">
        <span>Configure seu <strong>Salário Líquido</strong> para acompanhar quanto cada área consome da sua renda mensal.</span>
      </div>
    `;
  }

  const cashVariable = Math.max(0, variableExpensesTotal - creditSpentMonth);
  const segments = [
    { label: 'Contas Fixas (Essencial)', val: totalFixed, color: '#2DD4BF' },
    { label: 'Compras à Vista (Pix/Déb/VR)', val: cashVariable, color: '#F59E0B' },
    { label: 'Cartão de Crédito', val: creditSpentMonth, color: '#FBBF24' },
    { label: 'Guardado em Metas', val: goalsSavedThisMonth, color: '#10B981' },
    { label: 'Saldo Livre Disponível', val: Math.max(0, freeBalanceAfterFixed), color: 'rgba(52, 211, 153, 0.34)' }
  ];

  const denom = Math.max(totalIncome, totalFixed + variableExpensesTotal + goalsSavedThisMonth, 1);

  const barParts = segments
    .filter((s) => s.val > 0)
    .map((s) => {
      const pct = Math.max(1.8, (s.val / denom) * 100);
      return `<div class="anatomy-seg" style="width:${pct.toFixed(2)}%; background:${s.color}" title="${s.label}: ${formatBRL(s.val, discrete)}"></div>`;
    })
    .join('');

  const legendParts = segments
    .map((s) => {
      const pct = totalIncome > 0 ? ((s.val / totalIncome) * 100).toFixed(0) : 0;
      return `
        <div class="anatomy-legend-item">
          <span class="anatomy-dot" style="background:${s.color}"></span>
          <span class="anatomy-name">${s.label}</span>
          <strong class="anatomy-val">${formatCompactBRL(s.val, discrete)} <small>(${pct}%)</small></strong>
        </div>
      `;
    })
    .join('');

  return `
    <div class="anatomy-wrap">
      <div class="anatomy-track">${barParts}</div>
      <div class="anatomy-legend-grid">${legendParts}</div>
    </div>
  `;
}

export function renderFutureInstallmentsChart(state, startMonthKey, discrete = false) {
  const months = [0, 1, 2, 3, 4, 5].map((delta) => {
    const mk = shiftMonthKey(startMonthKey, delta);
    const txs = (state.transactions || []).filter(
      (t) => t.monthKey === mk && t.type === 'expense' && (t.installmentTotal || 1) > 1
    );
    const total = txs.reduce((s, t) => s + Number(t.amount || 0), 0);
    return {
      monthKey: mk,
      label: formatShortMonthLabel(mk),
      total,
      count: txs.length
    };
  });

  const maxVal = Math.max(100, ...months.map((m) => m.total));
  const salaryBase = Number(state.salary?.baseNet || 0) + Number(state.salary?.advanceAmount || 0);

  return `
    <div class="installment-bars-grid">
      ${months
        .map((m) => {
          const hPct = m.total > 0 ? Math.max(10, (m.total / maxVal) * 100) : 5;
          const salPct = salaryBase > 0 && m.total > 0 ? `${((m.total / salaryBase) * 100).toFixed(0)}% sal.` : '';
          return `
            <div class="inst-col">
              <span class="inst-amount">${m.total > 0 ? formatCompactBRL(m.total, discrete) : '—'}</span>
              <div class="inst-bar-track">
                <div class="inst-bar-fill ${m.total > 0 ? 'has-val' : ''}" style="height:${hPct.toFixed(1)}%"></div>
              </div>
              <span class="inst-month">${m.label}</span>
              <small class="inst-pct">${salPct}</small>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderMultiMonthComparisonChart(state, activeMonthKey, discrete = false) {
  const series = computeSixMonthHistory(state, activeMonthKey);
  const maxVal = Math.max(100, ...series.flatMap((s) => [s.income, s.spent]));

  return `
    <div class="history-months-grid">
      ${series
        .map((m) => {
          const incPct = m.income > 0 ? Math.max(6, (m.income / maxVal) * 100) : 3;
          const spPct = m.spent > 0 ? Math.max(6, (m.spent / maxVal) * 100) : 3;
          const over = m.spent > m.income && m.income > 0;
          return `
            <button type="button" class="hist-month-col ${m.isCurrent ? 'active-month' : ''}" data-jump-month="${m.monthKey}" title="Abrir ${m.label}">
              <div class="hist-dual-bars">
                <div class="hist-bar income" style="height:${incPct.toFixed(1)}%" title="Receita: ${formatBRL(m.income, discrete)}"></div>
                <div class="hist-bar ${over ? 'danger' : 'spent'}" style="height:${spPct.toFixed(1)}%" title="Gasto + Fixos: ${formatBRL(m.spent, discrete)}"></div>
              </div>
              <strong class="hist-m-lbl">${m.label}</strong>
              <span class="hist-m-bal ${m.balance < 0 ? 'neg' : 'pos'}">${m.hasActivity ? formatCompactBRL(m.balance, discrete) : '—'}</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}
