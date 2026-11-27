// ============================================================================
// AURA GLASS FINANÇAS — PERSISTÊNCIA LOCAL, EXPORTAÇÃO CSV/JSON & SYNC NUVEM
// ============================================================================

import { DEFAULT_QUICK_PRESETS, DEFAULT_CARDS, getCategoryById, getPaymentMethodById } from './data.js';

const STORAGE_KEY = 'aura_financas_state_v1';
const GEMINI_CFG_KEY = 'aura_financas_gemini_v1';
const CLOUD_CFG_KEY = 'aura_financas_cloud_v1';

export function createInitialState() {
  return {
    version: 1,
    updatedAt: Date.now(),
    discreteMode: false,
    userName: '',
    salary: {
      baseNet: 0,
      advanceAmount: 0,
      benefitVR: 0,
      includeBenefitInTotal: true,
      payday: 5,
      workHours: 220,
      monthlyOverrides: {}
    },
    transactions: [],
    fixedBills: [],
    budgets: {
      mercado: 1000,
      alimentacao: 500,
      transporte: 400,
      compras: 350,
      lazer: 300
    },
    cards: [...DEFAULT_CARDS],
    goals: [],
    quickPresets: [...DEFAULT_QUICK_PRESETS],
    savedAiReports: []
  };
}

export function loadAppState() {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      salary: {
        ...base.salary,
        ...(parsed.salary || {}),
        monthlyOverrides: parsed.salary?.monthlyOverrides || {}
      },
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      fixedBills: Array.isArray(parsed.fixedBills) ? parsed.fixedBills : [],
      budgets: { ...base.budgets, ...(parsed.budgets || {}) },
      cards: Array.isArray(parsed.cards) && parsed.cards.length ? parsed.cards : [...DEFAULT_CARDS],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      quickPresets: Array.isArray(parsed.quickPresets) && parsed.quickPresets.length ? parsed.quickPresets : [...DEFAULT_QUICK_PRESETS],
      savedAiReports: Array.isArray(parsed.savedAiReports) ? parsed.savedAiReports : []
    };
  } catch (err) {
    console.warn('Erro ao carregar dados locais:', err);
    return base;
  }
}

export function saveAppState(state, { skipCloud = false } = {}) {
  state.updatedAt = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Falha ao salvar no localStorage:', err);
  }
  if (!skipCloud && cloudRuntime.connected) {
    pushStateToCloud(state).catch((e) => console.warn('Falha ao sincronizar nuvem:', e));
  }
}

// ============================================================================
// CONFIGURAÇÃO PRIVADA DA API GEMINI (SALVA APENAS NO DISPOSITIVO)
// ============================================================================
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

// ============================================================================
// EXPORTAÇÃO E IMPORTAÇÃO DE BACKUP (JSON COMPLETO + PLANILHA EXCEL CSV)
// ============================================================================
export function exportBackupJSON(state) {
  const payload = {
    app: 'Aura Glass Finanças',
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
        const base = createInitialState();
        const merged = {
          ...base,
          ...incoming,
          salary: { ...base.salary, ...(incoming.salary || {}) },
          transactions: Array.isArray(incoming.transactions) ? incoming.transactions : [],
          fixedBills: Array.isArray(incoming.fixedBills) ? incoming.fixedBills : [],
          goals: Array.isArray(incoming.goals) ? incoming.goals : [],
          updatedAt: Date.now()
        };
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

  const header = ['Data', 'Mês', 'Tipo', 'Descrição', 'Categoria', 'Forma de Pagamento', 'Parcela', 'Valor (R$)'];
  const rows = txs.map((tx) => {
    const cat = getCategoryById(tx.category, tx.type);
    const method = getPaymentMethodById(tx.method);
    const tipoStr = tx.type === 'income' ? 'Entrada' : 'Saída';
    const parcelaStr = (tx.installmentTotal || 1) > 1 ? `${tx.installmentIndex}/${tx.installmentTotal}` : 'À vista';
    const valorStr = Number(tx.amount || 0).toFixed(2).replace('.', ',');
    const cleanDesc = String(tx.description || '').replace(/;/g, ',').replace(/"/g, '""');
    return [
      tx.date,
      tx.monthKey,
      tipoStr,
      `"${cleanDesc}"`,
      `"${cat.name}"`,
      `"${method.name}"`,
      parcelaStr,
      valorStr
    ].join(';');
  });

  // UTF-8 BOM para Excel em Português abrir acentos e colunas perfeitamente
  const csvContent = '\uFEFF' + [header.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `extrato-aura-financas-${monthKey || 'completo'}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ============================================================================
// SINCRONIZAÇÃO EM TEMPO REAL CELULAR <-> TABLET (FIREBASE FIRESTORE OPCIONAL)
// ============================================================================
export const cloudRuntime = {
  connected: false,
  syncCode: '',
  db: null,
  docRef: null,
  unsubscribe: null,
  isApplyingRemote: false
};

export function loadCloudConfig() {
  try {
    const raw = localStorage.getItem(CLOUD_CFG_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveCloudConfig(cfg) {
  if (!cfg) {
    localStorage.removeItem(CLOUD_CFG_KEY);
    return;
  }
  localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg));
}

export function parseFirebaseConfigInput(rawText) {
  const trimmed = (rawText || '').trim();
  if (!trimmed) throw new Error('Cole o objeto firebaseConfig do seu projeto Firebase.');
  try {
    return JSON.parse(trimmed);
  } catch {
    // Extrair pares chave: "valor" mesmo se colado como código JS (const firebaseConfig = { ... })
    const extract = (key) => {
      const rx = new RegExp(`${key}\\s*:\\s*['"]([^'"]+)['"]`);
      const m = trimmed.match(rx);
      return m ? m[1] : undefined;
    };
    const apiKey = extract('apiKey');
    const projectId = extract('projectId');
    if (!apiKey || !projectId) {
      throw new Error('Não foi possível identificar apiKey e projectId no texto colado.');
    }
    return {
      apiKey,
      authDomain: extract('authDomain') || `${projectId}.firebaseapp.com`,
      projectId,
      storageBucket: extract('storageBucket'),
      messagingSenderId: extract('messagingSenderId'),
      appId: extract('appId')
    };
  }
}

export async function connectCloudSync({ firebaseConfig, syncCode, currentState, onRemoteUpdate, onStatusChange }) {
  const cleanCode = (syncCode || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (cleanCode.length < 4) {
    throw new Error('Use um código de sincronização com pelo menos 4 letras/números.');
  }

  disconnectCloudSync();

  const [{ initializeApp, getApps }, { getFirestore, doc, getDoc, setDoc, onSnapshot }] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
  ]);

  const appName = 'aura-financas-sync';
  const existing = getApps().find((a) => a.name === appName);
  const fbApp = existing || initializeApp(firebaseConfig, appName);
  const db = getFirestore(fbApp);
  const docRef = doc(db, 'aura_financas_sync', cleanCode);

  cloudRuntime.db = db;
  cloudRuntime.docRef = docRef;
  cloudRuntime.syncCode = cleanCode;
  cloudRuntime.setDocFn = setDoc;

  const snap = await getDoc(docRef);
  if (snap.exists()) {
    const remote = snap.data()?.payload;
    if (remote && (remote.updatedAt || 0) > (currentState.updatedAt || 0)) {
      cloudRuntime.isApplyingRemote = true;
      onRemoteUpdate(remote);
      cloudRuntime.isApplyingRemote = false;
    } else {
      await setDoc(docRef, { payload: currentState, syncedAt: Date.now() }, { merge: true });
    }
  } else {
    await setDoc(docRef, { payload: currentState, syncedAt: Date.now() });
  }

  cloudRuntime.unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (!docSnap.exists()) return;
    const remote = docSnap.data()?.payload;
    if (!remote) return;
    if ((remote.updatedAt || 0) > (currentState.updatedAt || 0)) {
      cloudRuntime.isApplyingRemote = true;
      onRemoteUpdate(remote);
      cloudRuntime.isApplyingRemote = false;
    }
  });

  cloudRuntime.connected = true;
  saveCloudConfig({ firebaseConfig, syncCode: cleanCode });
  onStatusChange?.(true, cleanCode);
}

export async function pushStateToCloud(state) {
  if (!cloudRuntime.connected || !cloudRuntime.docRef || cloudRuntime.isApplyingRemote || !cloudRuntime.setDocFn) {
    return;
  }
  await cloudRuntime.setDocFn(
    cloudRuntime.docRef,
    { payload: state, syncedAt: Date.now() },
    { merge: true }
  );
}

export function disconnectCloudSync(onStatusChange) {
  if (cloudRuntime.unsubscribe) {
    try {
      cloudRuntime.unsubscribe();
    } catch {}
  }
  cloudRuntime.connected = false;
  cloudRuntime.unsubscribe = null;
  cloudRuntime.docRef = null;
  onStatusChange?.(false, '');
}
