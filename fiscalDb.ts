export type FiscalMode = "client" | "provider";

export type FiscalPdf = {
  id: string;
  userId: string;
  mode: FiscalMode;
  name: string;
  size: number;
  uploadedAt: string;
  blob: Blob;
};

const DB_NAME = "aurenservice-fiscal-documents";
const DB_VERSION = 2;
const STORE_NAME = "pdfs";

export const MAX_PDF_SIZE = 15 * 1024 * 1024;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB indisponível."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      const store = db.objectStoreNames.contains(STORE_NAME)
        ? request.transaction!.objectStore(STORE_NAME)
        : db.createObjectStore(STORE_NAME, { keyPath: "id" });

      // PDFs antigos (versão 1) não têm userId e deixam de aparecer na lista.
      if (!store.indexNames.contains("byUser")) {
        store.createIndex("byUser", "userId", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Não foi possível abrir o armazenamento."));
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDb();

  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode);
      const request = operation(transaction.objectStore(STORE_NAME));

      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () =>
        reject(transaction.error ?? new Error("Falha na operação."));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error("Operação cancelada."));
    });
  } finally {
    db.close();
  }
}

export async function listarPdfs(
  userId: string,
  mode: FiscalMode
): Promise<FiscalPdf[]> {
  const todos = await run<FiscalPdf[]>("readonly", (store) =>
    store.index("byUser").getAll(userId)
  );

  return todos
    .filter((item) => item.mode === mode)
    .sort(
      (a, b) =>
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
}

export async function salvarPdf(documento: FiscalPdf): Promise<void> {
  await run("readwrite", (store) => store.put(documento));
}

export async function excluirPdf(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
}

/** Chame no logout para não deixar documentos fiscais no aparelho. */
export async function limparPdfsDoUsuario(userId: string): Promise<void> {
  const documentos = await run<FiscalPdf[]>("readonly", (store) =>
    store.index("byUser").getAll(userId)
  );

  for (const documento of documentos) {
    await excluirPdf(documento.id);
  }
}

/** Confere os primeiros bytes: um PDF de verdade começa com "%PDF-". */
export async function ehPdfValido(file: File): Promise<boolean> {
  const cabecalho = await file.slice(0, 5).arrayBuffer();
  return new TextDecoder().decode(cabecalho) === "%PDF-";
}

export function pedirArmazenamentoPersistente(): void {
  try {
    void navigator.storage?.persist?.();
  } catch {
    // Não suportado: segue sem persistência garantida.
  }
}
