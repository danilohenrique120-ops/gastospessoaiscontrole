// ============================================================================
// AURA FINANÇAS — PERSISTÊNCIA EM NUVEM AUTOMÁTICA MULTIDISPOSITIVO & HISTÓRICO
// Sincroniza automaticamente em tempo real entre todos os computadores, celulares
// e tablets em que o link for aberto + mantém histórico auditável completo.
// ============================================================================

import { DEFAULT_QUICK_PRESETS, DEFAULT_CARDS, getCategoryById, getPaymentMethodById, uid } from './data.js';

const STORAGE_KEY = 'aura_financas_state_v2';
const LEGACY_STORAGE_KEY = 'aura_financas_state_v1';
const GEMINI_CFG_KEY = 'aura_financas_gemini_v1';
const THEME_CFG_KEY = 'aura_financas_theme_v2';
const WORKSPACE_CFG_KEY = 'aura_financas_workspace_v2';

// Configuração de Nuvem Padrão (Firestore em Tempo Real — conecta automaticamente ao abrir o link)
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBKwC1xR4mApDsC118ogXjAS53EdgwC_28',
  authDomain: 'ingles-srs.firebaseapp.com',
  projectId: 'ingles-srs',
  storageBucket: 'ingles-srs.firebasestorage.app',
  messagingSenderId: '183917829949',
  appId: '1:183917829949:web:98def0789f0d2b02532f54'
};

const CLOUD_COLLECTION = 'aura_financas_cloud_v2';
const DEFAULT_WORKSPACE_ID = 'principal';

export function getDeviceLabel() {
  const ua = navigator.userAgent || '';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'Celular Android' : 'Tablet Android';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Computador Windows';
  if (/Linux/i.test(ua)) return 'Computador Linux';
  return 'Navegador Web';
}

export function createInitialState() {
  return {
    version: 2,
    updatedAt: 0, // IMPORTANTE: 0 até que haja ação real, evitando sobrescrever dados da nuvem em novo PC!
    discreteMode: false,
    salary: {
      baseNet: 0,
      advanceAmount: 0,
      benefitVR: 0,
      includeBenefitInTotal: true,
      payday: 5,
      workHours: 220,
      monthlyOverrides: {},
      updatedAt: 0
    },
    transactions: [],
    fixedBills: [],
    budgets: {
      mercado: 1000,
      alimentacao: 500,
      transporte: 400,
      compras: 350,
      lazer: 300,
      _updatedAt: 0
    },
    cards: [...DEFAULT_CARDS],
    goals: [],
    quickPresets: [...DEFAULT_QUICK_PRESETS],
    savedAiReports: [],
    historyLog: [],
    tombstones: {} // id -> timestamp de exclusão para sincronizar remoções entre todos os computadores
  };
}

export function loadAppState() {
  const base = createInitialState();
  try {
    // Migrar automaticamente se havia dados na v1 local
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    const rawV1 = !rawV2 ? localStorage.getItem(LEGACY_STORAGE_KEY) : null;
    const raw = rawV2 || rawV1;
    if (!raw) return base;

    const parsed = JSON.parse(raw);
    return normalizeStateObject(parsed, base);
  } catch (err) {
    console.warn('Erro ao carregar cache local:', err);
    return base;
  }
}

export function normalizeStateObject(parsed, base = createInitialState()) {
  if (!parsed || typeof parsed !== 'object') return base;
  return {
    ...base,
    ...parsed,
    updatedAt: Number(parsed.updatedAt || 0),
    salary: {
      ...base.salary,
      ...(parsed.salary || {}),
      monthlyOverrides: parsed.salary?.monthlyOverrides || {},
      updatedAt: Number(parsed.salary?.updatedAt || parsed.updatedAt || 0)
    },
    transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    fixedBills: Array.isArray(parsed.fixedBills) ? parsed.fixedBills : [],
    budgets: { ...base.budgets, ...(parsed.budgets || {}) },
    cards: Array.isArray(parsed.cards) && parsed.cards.length ? parsed.cards : [...DEFAULT_CARDS],
    goals: Array.isArray(parsed.goals) ? parsed.goals : [],
    quickPresets: Array.isArray(parsed.quickPresets) && parsed.quickPresets.length ? parsed.quickPresets : [...DEFAULT_QUICK_PRESETS],
    savedAiReports: Array.isArray(parsed.savedAiReports) ? parsed.savedAiReports : [],
    historyLog: Array.isArray(parsed.historyLog) ? parsed.historyLog : [],
    tombstones: parsed.tombstones && typeof parsed.tombstones === 'object' ? parsed.tombstones : {}
  };
}

// ============================================================================
// REGISTRO AUTOMÁTICO DE HISTÓRICO AUDITÁVEL E RESTAURÁVEL
// ============================================================================
export function appendHistoryEntry(state, { action, summary, amount = null, category = null, restorableItems = null }) {
  if (!Array.isArray(state.historyLog)) {
    state.historyLog = [];
  }
  const entry = {
    id: uid('hist'),
    timestamp: Date.now(),
    action,
    summary,
    amount,
    category,
    device: getDeviceLabel(),
    restorableItems: restorableItems ? JSON.parse(JSON.stringify(restorableItems)) : null
  };
  state.historyLog.unshift(entry);
  // Manter os 350 eventos mais recentes no documento sincronizado (além de todo o extrato mensal permanente)
  if (state.historyLog.length > 350) {
    state.historyLog = state.historyLog.slice(0, 350);
  }
  return entry;
}

// ============================================================================
// MESCLAGEM INTELIGENTE SEM PERDA DE DADOS ENTRE MÚLTIPLOS COMPUTADORES/CELULARES
// ============================================================================
function mergeArrayById(localArr = [], remoteArr = [], tombstones = {}, timeField = 'updatedAt') {
  const map = new Map();

  for (const item of localArr) {
    if (!item?.id) continue;
    const delAt = tombstones[item.id] || 0;
    const itemAt = Number(item[timeField] || item.createdAt || item.savedAt || item.timestamp || 1);
    if (delAt >= itemAt) continue;
    map.set(item.id, item);
  }

  for (const rItem of remoteArr) {
    if (!rItem?.id) continue;
    const delAt = tombstones[rItem.id] || 0;
    const rAt = Number(rItem[timeField] || rItem.createdAt || rItem.savedAt || rItem.timestamp || 1);
    if (delAt >= rAt) continue;

    const existing = map.get(rItem.id);
    if (!existing) {
      map.set(rItem.id, rItem);
    } else {
      const lAt = Number(existing[timeField] || existing.createdAt || existing.savedAt || existing.timestamp || 1);
      if (rAt >= lAt) {
        map.set(rItem.id, rItem);
      }
    }
  }

  return Array.from(map.values());
}

function mergeFixedBills(localBills = [], remoteBills = [], tombstones = {}) {
  const merged = mergeArrayById(localBills, remoteBills, tombstones);
  const localMap = new Map(localBills.map((b) => [b.id, b]));
  const remoteMap = new Map(remoteBills.map((b) => [b.id, b]));

  return merged.map((bill) => {
    const lb = localMap.get(bill.id);
    const rb = remoteMap.get(bill.id);
    const paidMonths = { ...(lb?.paidMonths || {}) };
    for (const [mk, rVal] of Object.entries(rb?.paidMonths || {})) {
      const lVal = paidMonths[mk];
      if (!lVal || Number(rVal?.updatedAt || 0) >= Number(lVal?.updatedAt || 0)) {
        paidMonths[mk] = rVal;
      }
    }
    return { ...bill, paidMonths };
  });
}

export function mergeStates(localRaw, remoteRaw) {
  const local = normalizeStateObject(localRaw);
  const remote = normalizeStateObject(remoteRaw);

  // 1. Unir tombstones (exclusões vencem versões mais antigas do mesmo item)
  const tombstones = { ...(local.tombstones || {}) };
  for (const [id, ts] of Object.entries(remote.tombstones || {})) {
    if (Number(ts) > Number(tombstones[id] || 0)) {
      tombstones[id] = Number(ts);
    }
  }

  // 2. Mesclar coleções sem perder registros feitos em outro computador/celular
  const transactions = mergeArrayById(local.transactions, remote.transactions, tombstones);
  const fixedBills = mergeFixedBills(local.fixedBills, remote.fixedBills, tombstones);
  const goals = mergeArrayById(local.goals, remote.goals, tombstones);
  const cards = mergeArrayById(local.cards, remote.cards, tombstones);
  const savedAiReports = mergeArrayById(local.savedAiReports, remote.savedAiReports, tombstones, 'savedAt')
    .sort((a, b) => Number(b.savedAt || 0) - Number(a.savedAt || 0));
  const historyLog = mergeArrayById(local.historyLog, remote.historyLog, {}, 'timestamp')
    .sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0))
    .slice(0, 350);

  // 3. Salário e Orçamentos: manter a configuração editada mais recentemente
  const localSalTime = Number(local.salary?.updatedAt || 0);
  const remoteSalTime = Number(remote.salary?.updatedAt || 0);
  const salary = remoteSalTime >= localSalTime && remoteSalTime > 0 ? remote.salary : local.salary;

  const localBudTime = Number(local.budgets?._updatedAt || 0);
  const remoteBudTime = Number(remote.budgets?._updatedAt || 0);
  const budgets = remoteBudTime >= localBudTime && remoteBudTime > 0 ? remote.budgets : local.budgets;

  const mergedUpdatedAt = Math.max(Number(local.updatedAt || 0), Number(remote.updatedAt || 0));

  return {
    ...local,
    version: 2,
    updatedAt: mergedUpdatedAt,
    salary,
    budgets,
    transactions,
    fixedBills,
    goals,
    cards: cards.length ? cards : [...DEFAULT_CARDS],
    savedAiReports,
    historyLog,
    tombstones
  };
}

// ============================================================================
// SALVAMENTO LOCAL + ENVIO AUTOMÁTICO PARA NUVEM
// ============================================================================
export function getCloudSerializableState(state) {
  // Não sincroniza modo discreto local para não afetar outra tela aberta
  const copy = { ...state };
  delete copy.discreteMode;
  return JSON.parse(JSON.stringify(copy));
}

export function saveAppState(state, { skipCloud = false, touchTimestamp = true } = {}) {
  if (touchTimestamp) {
    state.updatedAt = Date.now();
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Falha ao salvar no localStorage:', err);
  }
  if (!skipCloud && cloudRuntime.connected && !cloudRuntime.isApplyingRemote) {
    pushStateToCloud(state);
  }
}

// ============================================================================
// PREFERÊNCIAS LOCAIS (TEMA CLARO/ESCURO & GEMINI API KEY)
// ============================================================================
export function loadThemePreference() {
  return localStorage.getItem(THEME_CFG_KEY) || 'light';
}

export function saveThemePreference(theme) {
  localStorage.setItem(THEME_CFG_KEY, theme);
}

export function loadGeminiConfig() {
  try {
    const raw = localStorage.getItem(GEMINI_CFG_KEY);
    if (!raw) return { apiKey: '', model: 'gemini-2.5-flash' };
    const parsed = JSON.parse(raw);
    return {
      apiKey: (parsed.apiKey || '').trim(),
      model: parsed.model || 'gemini-2.5-flash'
    };
  } catch {
    return { apiKey: '', model: 'gemini-2.5-flash' };
  }
}

export function saveGeminiConfig(cfg) {
  localStorage.setItem(
    GEMINI_CFG_KEY,
    JSON.stringify({
      apiKey: (cfg.apiKey || '').trim(),
      model: cfg.model || 'gemini-2.5-flash'
    })
  );
}

export function loadWorkspaceId() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = (params.get('conta') || params.get('ws') || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (fromUrl && fromUrl.length >= 3) {
    localStorage.setItem(WORKSPACE_CFG_KEY, fromUrl);
    return fromUrl;
  }
  return localStorage.getItem(WORKSPACE_CFG_KEY) || DEFAULT_WORKSPACE_ID;
}

export function saveWorkspaceId(wsId) {
  const clean = (wsId || DEFAULT_WORKSPACE_ID).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || DEFAULT_WORKSPACE_ID;
  localStorage.setItem(WORKSPACE_CFG_KEY, clean);
  return clean;
}

// ============================================================================
// MOTOR DE SINCRONIZAÇÃO EM TEMPO REAL NA NUVEM (AUTOMÁTICO AO ABRIR O LINK)
// ============================================================================
export const cloudRuntime = {
  connected: false,
  status: 'connecting', // 'connecting' | 'synced' | 'syncing' | 'offline'
  workspaceId: DEFAULT_WORKSPACE_ID,
  lastSyncedAt: 0,
  db: null,
  docRef: null,
  setDocFn: null,
  getDocFn: null,
  unsubscribe: null,
  isApplyingRemote: false,
  onStatusChange: null,
  onRemoteStateMerged: null
};

function notifyCloudStatus(status, detail = '') {
  cloudRuntime.status = status;
  cloudRuntime.onStatusChange?.(status, cloudRuntime.workspaceId, detail);
}

export async function initAutomaticCloudSync({ getState, onMergedState, onStatusChange }) {
  cloudRuntime.onStatusChange = onStatusChange;
  cloudRuntime.onRemoteStateMerged = onMergedState;
  const workspaceId = loadWorkspaceId();
  cloudRuntime.workspaceId = workspaceId;

  notifyCloudStatus('connecting', 'Conectando à nuvem...');

  try {
    const [{ initializeApp, getApps }, { getFirestore, doc, getDoc, setDoc, onSnapshot }] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js')
    ]);

    const appName = 'aura-financas-auto-cloud';
    const existing = getApps().find((a) => a.name === appName);
    const fbApp = existing || initializeApp(DEFAULT_FIREBASE_CONFIG, appName);
    const db = getFirestore(fbApp);
    const docRef = doc(db, CLOUD_COLLECTION, workspaceId);

    cloudRuntime.db = db;
    cloudRuntime.docRef = docRef;
    cloudRuntime.setDocFn = setDoc;
    cloudRuntime.getDocFn = getDoc;

    // 1. Ler primeiro da nuvem para NUNCA sobrescrever dados em um computador novo!
    const snap = await getDoc(docRef);
    const currentLocal = getState();

    if (snap.exists() && snap.data()?.payload) {
      const remotePayload = snap.data().payload;
      const merged = mergeStates(currentLocal, remotePayload);
      cloudRuntime.isApplyingRemote = true;
      onMergedState(merged);
      cloudRuntime.isApplyingRemote = false;

      // Se o aparelho local tinha dados novos que ainda não estavam na nuvem, envia a fusão
      if (Number(currentLocal.updatedAt || 0) > Number(remotePayload.updatedAt || 0)) {
        await setDoc(
          docRef,
          { payload: getCloudSerializableState(merged), syncedAt: Date.now(), lastDevice: getDeviceLabel() },
          { merge: true }
        );
      }
    } else if (Number(currentLocal.updatedAt || 0) > 0) {
      // Primeiro envio caso já houvesse lançamentos locais
      await setDoc(docRef, {
        payload: getCloudSerializableState(currentLocal),
        syncedAt: Date.now(),
        lastDevice: getDeviceLabel()
      });
    }

    // 2. Assinar atualizações em tempo real vindas de qualquer outro computador, tablet ou celular
    if (cloudRuntime.unsubscribe) {
      try {
        cloudRuntime.unsubscribe();
      } catch {}
    }

    cloudRuntime.unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (!docSnap.exists()) return;
        const data = docSnap.data();
        const remotePayload = data?.payload;
        if (!remotePayload) return;

        const latestLocal = getState();
        const remoteTime = Number(remotePayload.updatedAt || 0);
        const localTime = Number(latestLocal.updatedAt || 0);

        if (remoteTime > localTime || (localTime === 0 && remoteTime > 0)) {
          const merged = mergeStates(latestLocal, remotePayload);
          cloudRuntime.isApplyingRemote = true;
          onMergedState(merged);
          cloudRuntime.isApplyingRemote = false;
        }
        cloudRuntime.lastSyncedAt = Date.now();
        cloudRuntime.connected = true;
        notifyCloudStatus('synced', `Sincronizado (${workspaceId})`);
      },
      (err) => {
        console.warn('Listener nuvem em espera/offline:', err);
        notifyCloudStatus('offline', 'Modo offline — sincroniza ao reconectar');
      }
    );

    cloudRuntime.connected = true;
    cloudRuntime.lastSyncedAt = Date.now();
    notifyCloudStatus('synced', `Sincronizado (${workspaceId})`);
  } catch (err) {
    console.warn('Inicialização em modo offline temporário:', err);
    cloudRuntime.connected = false;
    notifyCloudStatus('offline', 'Sem conexão — dados salvos localmente até reconectar');
  }
}

export async function pushStateToCloud(state) {
  if (!cloudRuntime.connected || !cloudRuntime.docRef || cloudRuntime.isApplyingRemote || !cloudRuntime.setDocFn) {
    return;
  }
  try {
    notifyCloudStatus('syncing', 'Salvando na nuvem...');
    await cloudRuntime.setDocFn(
      cloudRuntime.docRef,
      {
        payload: getCloudSerializableState(state),
        syncedAt: Date.now(),
        lastDevice: getDeviceLabel()
      },
      { merge: true }
    );
    cloudRuntime.lastSyncedAt = Date.now();
    notifyCloudStatus('synced', `Sincronizado (${cloudRuntime.workspaceId})`);
  } catch (err) {
    console.warn('Falha temporária ao salvar na nuvem:', err);
    notifyCloudStatus('offline', 'Pendente de envio');
  }
}

export async function forceRefreshFromCloud(getState, onMergedState) {
  if (!cloudRuntime.docRef || !cloudRuntime.getDocFn) return false;
  try {
    notifyCloudStatus('syncing', 'Atualizando...');
    const snap = await cloudRuntime.getDocFn(cloudRuntime.docRef);
    if (snap.exists() && snap.data()?.payload) {
      const merged = mergeStates(getState(), snap.data().payload);
      cloudRuntime.isApplyingRemote = true;
      onMergedState(merged);
      cloudRuntime.isApplyingRemote = false;
    }
    notifyCloudStatus('synced', `Sincronizado (${cloudRuntime.workspaceId})`);
    return true;
  } catch {
    notifyCloudStatus('offline', 'Sem conexão no momento');
    return false;
  }
}

// ============================================================================
// EXPORTAÇÃO E IMPORTAÇÃO DE BACKUP (JSON COMPLETO + PLANILHA EXCEL CSV)
// ============================================================================
export function exportBackupJSON(state) {
  const payload = {
    app: 'Aura Finanças',
    exportedAt: new Date().toISOString(),
    data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `aura-financas-backup-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function importBackupJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.data && parsed.data.transactions ? parsed.data : parsed;
        if (!incoming || typeof incoming !== 'object') {
          throw new Error('Formato de arquivo inválido.');
        }
        const merged = normalizeStateObject({ ...incoming, updatedAt: Date.now() });
        resolve(merged);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Erro ao ler o arquivo.'));
    reader.readAsText(file, 'utf-8');
  });
}

export function exportTransactionsCSV(state, monthKey = null) {
  const txs = (state.transactions || [])
    .filter((t) => (!monthKey ? true : t.monthKey === monthKey))
    .sort((a, b) => b.date.localeCompare(a.date));

  const header = ['Data', 'Mês', 'Tipo', 'Descrição', 'Categoria', 'Propósito', 'Forma de Pagamento', 'Parcela', 'Valor (R$)'];
  const rows = txs.map((tx) => {
    const cat = getCategoryById(tx.category, tx.type);
    const method = getPaymentMethodById(tx.method);
    const tipoStr = tx.type === 'income' ? 'Entrada' : 'Saída';
    const propStr = tx.type === 'income' ? 'Renda' : (cat.bucketLabel || 'Despesa');
    const parcelaStr = (tx.installmentTotal || 1) > 1 ? `${tx.installmentIndex}/${tx.installmentTotal}` : 'À vista';
    const valorStr = Number(tx.amount || 0).toFixed(2).replace('.', ',');
    const cleanDesc = String(tx.description || '').replace(/;/g, ',').replace(/"/g, '""');
    return [
      tx.date,
      tx.monthKey,
      tipoStr,
      `"${cleanDesc}"`,
      `"${cat.name}"`,
      `"${propStr}"`,
      `"${method.name}"`,
      parcelaStr,
      valorStr
    ].join(';');
  });

  const csvContent = '\uFEFF' + [header.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `extrato-aura-financas-${monthKey || 'historico-completo'}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
