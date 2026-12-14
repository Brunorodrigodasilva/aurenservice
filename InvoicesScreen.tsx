import { useEffect, useState } from "react";
import { ArrowLeft, FileText, Plus } from "lucide-react";
import {
  MAX_PDF_SIZE,
  ehPdfValido,
  excluirPdf as excluirPdfDoBanco,
  listarPdfs,
  pedirArmazenamentoPersistente,
  salvarPdf,
  type FiscalMode,
  type FiscalPdf,
} from "./fiscalDb";

const ITEMS_DEMO = [
  { id: 1, title: "Serviço #001", date: "15/07/2026", value: "R$ 300,00" },
  { id: 2, title: "Serviço #002", date: "10/07/2026", value: "R$ 250,00" },
];

function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatarDataPdf(data: string) {
  return new Date(data).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function baixarPdf(documento: FiscalPdf) {
  const url = URL.createObjectURL(documento.blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = documento.name;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function abrirPdf(documento: FiscalPdf) {
  const url = URL.createObjectURL(documento.blob);
  const janela = window.open(url, "_blank", "noopener,noreferrer");

  // Alguns navegadores móveis (iOS Safari) bloqueiam a nova aba: baixa o arquivo.
  if (!janela) {
    URL.revokeObjectURL(url);
    baixarPdf(documento);
    return;
  }

  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function InvoicesScreen({
  onBack,
  mode,
  userId = "local",
}: {
  onBack: () => void;
  mode: FiscalMode;
  /** Id da conta logada. Sem ele, todos os usuários do aparelho compartilham os PDFs. */
  userId?: string;
}) {
  const [pdfs, setPdfs] = useState<FiscalPdf[]>([]);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const [loadingPdfs, setLoadingPdfs] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoadingPdfs(true);

    listarPdfs(userId, mode)
      .then((documentos) => {
        if (!cancelled) setPdfs(documentos);
      })
      .catch(() => {
        if (!cancelled) {
          setPdfNotice("Não foi possível carregar os PDFs salvos neste navegador.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingPdfs(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, userId]);

  const adicionarPdf = async (file: File | undefined) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setPdfNotice("Selecione um arquivo PDF válido.");
      return;
    }

    if (file.size <= 0) {
      setPdfNotice("O arquivo PDF selecionado está vazio.");
      return;
    }

    if (file.size > MAX_PDF_SIZE) {
      setPdfNotice("O PDF deve ter no máximo 15 MB.");
      return;
    }

    if (!(await ehPdfValido(file))) {
      setPdfNotice("O arquivo selecionado não é um PDF válido.");
      return;
    }

    const documento: FiscalPdf = {
      id: crypto.randomUUID(),
      userId,
      mode,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      blob: file,
    };

    try {
      await salvarPdf(documento);
      pedirArmazenamentoPersistente();
      setPdfs((prev) => [documento, ...prev]);
      setPdfNotice("PDF adicionado às notas fiscais.");
    } catch {
      setPdfNotice("Não foi possível salvar o PDF neste navegador.");
    }
  };

  const excluirPdf = async (id: string) => {
    try {
      await excluirPdfDoBanco(id);
      setPdfs((prev) => prev.filter((documento) => documento.id !== id));
      setPdfNotice("PDF removido.");
    } catch {
      setPdfNotice("Não foi possível remover o PDF.");
    }
  };

  const inputId = `fiscal-pdf-${mode}`;

  return (
    <div className="absolute inset-0 overflow-y-auto bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-14">
        {/* CABEÇALHO */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted transition active:scale-95"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-extrabold text-foreground">Notas fiscais</h1>

            <p className="text-xs text-muted-foreground">
              {mode === "client"
                ? "Notas dos serviços contratados"
                : "Notas dos serviços prestados"}
            </p>
          </div>
        </div>

        {/* UPLOAD */}
        <section className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30">
              <FileText size={22} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-extrabold text-foreground">
                Adicionar nota fiscal em PDF
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Selecione um documento PDF de até 15 MB.
              </p>
            </div>
          </div>

          <label
            htmlFor={inputId}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-extrabold text-primary-foreground transition focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 active:scale-[0.98]"
          >
            <Plus size={17} aria-hidden="true" />
            Adicionar PDF
            <input
              id={inputId}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(event) => {
                const input = event.currentTarget;
                void adicionarPdf(input.files?.[0]);
                input.value = "";
              }}
            />
          </label>

          {pdfNotice && (
            <div
              role="status"
              className="mt-3 flex items-start justify-between gap-3 rounded-2xl bg-muted p-3"
            >
              <p className="text-xs font-semibold text-foreground">{pdfNotice}</p>

              <button
                type="button"
                onClick={() => setPdfNotice(null)}
                className="shrink-0 text-sm font-bold text-muted-foreground"
                aria-label="Fechar aviso"
              >
                ×
              </button>
            </div>
          )}
        </section>

        {/* PDFs ENVIADOS */}
        <section className="mt-5">
          <div className="mb-3">
            <h2 className="text-sm font-extrabold text-foreground">PDFs anexados</h2>

            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {pdfs.length} documento{pdfs.length === 1 ? "" : "s"}
            </p>
          </div>

          {loadingPdfs ? (
            <div className="rounded-3xl border border-border bg-card p-6 text-center text-xs text-muted-foreground">
              Carregando PDFs...
            </div>
          ) : pdfs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-10 text-center">
              <FileText
                size={24}
                className="mx-auto text-muted-foreground"
                aria-hidden="true"
              />

              <p className="mt-3 text-sm font-extrabold text-foreground">
                Nenhum PDF adicionado
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Os documentos enviados aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pdfs.map((documento) => (
                <div
                  key={documento.id}
                  className="rounded-3xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30">
                      <FileText size={19} aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-foreground">
                        {documento.name}
                      </p>

                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {formatarTamanho(documento.size)} •{" "}
                        {formatarDataPdf(documento.uploadedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => abrirPdf(documento)}
                      className="rounded-xl bg-primary/10 px-2 py-2.5 text-[10px] font-extrabold text-primary"
                    >
                      Abrir PDF
                    </button>

                    <button
                      type="button"
                      onClick={() => baixarPdf(documento)}
                      className="rounded-xl bg-muted px-2 py-2.5 text-[10px] font-extrabold text-foreground"
                    >
                      Baixar
                    </button>

                    <button
                      type="button"
                      onClick={() => void excluirPdf(documento.id)}
                      className="rounded-xl bg-red-50 px-2 py-2.5 text-[10px] font-extrabold text-red-600 dark:bg-red-950/30"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SERVIÇOS (EXEMPLO) */}
        <section className="mt-6">
          <h2 className="text-sm font-extrabold text-foreground">Serviços</h2>

          <p className="mb-3 mt-1 text-[10px] leading-relaxed text-muted-foreground">
            Exemplos de demonstração. Com o backend conectado, cada PDF poderá ser
            associado ao serviço e à nota fiscal correspondente.
          </p>

          <div className="space-y-3">
            {ITEMS_DEMO.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-3xl border border-border bg-card p-4"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.date}</p>
                </div>

                <p className="text-sm font-extrabold text-primary">{item.value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default InvoicesScreen;
