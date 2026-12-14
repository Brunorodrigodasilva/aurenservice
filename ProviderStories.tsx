
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  X,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Camera,
  Play,
  Pause,
} from "lucide-react";

/* =====================================================
   TIPOS
===================================================== */

export type ProviderStory = {
  id: string;
  providerId: number;
  media: string;
  type: "image" | "video";
  caption: string;
  createdAt: number;
};

/* =====================================================
   CONFIGURAÇÕES
===================================================== */

const STORAGE_KEY = "aurenservice_provider_stories";

const STORY_DURATION = 24 * 60 * 60 * 1000;

const MAX_FILE_SIZE = 15 * 1024 * 1024;

/* =====================================================
   ARMAZENAMENTO
===================================================== */

function readAllStories(): ProviderStory[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    const stories: ProviderStory[] = stored
      ? JSON.parse(stored)
      : [];

    if (!Array.isArray(stories)) return [];

    const validStories = stories.filter(
      (story) =>
        story &&
        typeof story.id === "string" &&
        typeof story.providerId === "number" &&
        typeof story.media === "string" &&
        typeof story.createdAt === "number" &&
        Date.now() - story.createdAt < STORY_DURATION
    );

    if (validStories.length !== stories.length) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(validStories)
      );
    }

    return validStories;
  } catch {
    return [];
  }
}

function saveAllStories(stories: ProviderStory[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(stories)
  );
}

/* =====================================================
   BUSCAR STORIES DE UM PRESTADOR
===================================================== */

export function getProviderStories(
  providerId: number
): ProviderStory[] {
  return readAllStories()
    .filter((story) => story.providerId === providerId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

/* =====================================================
   PUBLICAÇÃO E GERENCIAMENTO
===================================================== */

export function ProviderStoryManager({
  providerId,
}: {
  providerId: number;
}) {
  const [stories, setStories] = useState<ProviderStory[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [type, setType] = useState<"image" | "video">("image");
  const [publicando, setPublicando] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setStories(getProviderStories(providerId));
  }, [providerId]);

  const limparPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreview(null);
    setCaption("");
  };

  /* =====================================================
     SELECIONAR ARQUIVO
  ===================================================== */

  const selecionarArquivo = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      !file.type.startsWith("image/") &&
      !file.type.startsWith("video/")
    ) {
      alert("Selecione uma imagem ou vídeo válido.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert("O arquivo deve ter no máximo 15 MB.");
      event.target.value = "";
      return;
    }

    limparPreview();

    const url = URL.createObjectURL(file);

    previewUrlRef.current = url;

    setPreview(url);

    setType(
      file.type.startsWith("video/")
        ? "video"
        : "image"
    );

    event.target.value = "";
  };

  /* =====================================================
     PUBLICAR STORY
  ===================================================== */

  const publicar = async () => {
    if (!preview || publicando) return;

    setPublicando(true);

    try {
      const response = await fetch(preview);

      const blob = await response.blob();

      const reader = new FileReader();

      const mediaBase64: string = await new Promise(
        (resolve, reject) => {
          reader.onload = () =>
            resolve(String(reader.result));

          reader.onerror = () =>
            reject(new Error("Erro ao processar arquivo."));

          reader.readAsDataURL(blob);
        }
      );

      const novoStory: ProviderStory = {
        id: crypto.randomUUID(),
        providerId,
        media: mediaBase64,
        type,
        caption: caption.trim(),
        createdAt: Date.now(),
      };

      const todas = readAllStories();

      saveAllStories([
        ...todas,
        novoStory,
      ]);

      setStories(getProviderStories(providerId));

      limparPreview();

      alert("Story publicado com sucesso!");
    } catch (error) {
      console.error("Erro ao publicar story:", error);

      alert(
        "Não foi possível publicar. Tente outro arquivo."
      );
    } finally {
      setPublicando(false);
    }
  };

  /* =====================================================
     EXCLUIR STORY
  ===================================================== */

  const excluir = (id: string) => {
    const confirmar = window.confirm(
      "Deseja realmente excluir este story?"
    );

    if (!confirmar) return;

    const atualizados = readAllStories().filter(
      (story) => story.id !== id
    );

    saveAllStories(atualizados);

    setStories(getProviderStories(providerId));
  };

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  /* =====================================================
     INTERFACE
  ===================================================== */

  return (
    <div className="space-y-4">

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={selecionarArquivo}
      />

      {/* ADICIONAR STORY */}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-4 active:scale-[0.99] transition-all"
      >

        <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center">
          <Plus size={24} className="text-white" />
        </div>

        <div className="flex-1 text-left">

          <p className="text-sm font-extrabold text-foreground">
            Adicionar Story
          </p>

          <p className="text-xs text-muted-foreground mt-1">
            Compartilhe fotos e vídeos dos seus trabalhos.
          </p>

        </div>

        <Camera size={19} className="text-primary" />

      </button>

      {/* PRÉVIA */}

      {preview && (
        <div className="bg-card rounded-2xl border border-border p-4 space-y-3">

          <div className="flex items-center justify-between">

            <h3 className="text-sm font-extrabold text-foreground">
              Prévia do Story
            </h3>

            <button
              type="button"
              onClick={limparPreview}
              className="p-2 rounded-xl bg-muted"
              aria-label="Cancelar publicação"
            >
              <X size={18} />
            </button>

          </div>

          {type === "image" ? (
            <img
              src={preview}
              alt="Prévia do story"
              className="w-full max-h-80 object-contain rounded-xl bg-black"
            />
          ) : (
            <video
              src={preview}
              controls
              playsInline
              className="w-full max-h-80 rounded-xl bg-black"
            />
          )}

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={150}
            rows={3}
            placeholder="Escreva uma legenda para seu story..."
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground resize-none focus:outline-none focus:border-primary"
          />

          <div className="flex items-center justify-between">

            <span className="text-[10px] text-muted-foreground">
              {caption.length}/150 caracteres
            </span>

            <span className="text-[10px] text-muted-foreground">
              Expira em 24 horas
            </span>

          </div>

          <button
            type="button"
            onClick={publicar}
            disabled={publicando}
            className="w-full bg-primary text-primary-foreground rounded-xl py-3.5 font-bold text-sm disabled:opacity-50"
          >
            {publicando ? "Publicando..." : "Publicar Story"}
          </button>

        </div>
      )}

      {/* STORIES PUBLICADOS */}

      <div className="space-y-3">

        <div className="flex items-center justify-between">

          <h3 className="text-sm font-extrabold text-foreground">
            Meus Stories
          </h3>

          <span className="text-xs text-muted-foreground">
            {stories.length} publicados
          </span>

        </div>

        {stories.length === 0 ? (
          <div className="bg-muted/50 border border-border rounded-2xl p-5 text-center">

            <Camera
              size={25}
              className="mx-auto text-muted-foreground mb-2"
            />

            <p className="text-xs font-semibold text-foreground">
              Nenhum story publicado
            </p>

            <p className="text-[10px] text-muted-foreground mt-1">
              Seus clientes poderão visualizar seus stories no seu perfil.
            </p>

          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">

            {stories.map((story) => (
              <div
                key={story.id}
                className="relative aspect-[3/4] rounded-xl overflow-hidden bg-muted"
              >

                {story.type === "image" ? (
                  <img
                    src={story.media}
                    alt={story.caption || "Story publicado"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={story.media}
                    className="w-full h-full object-cover"
                    muted
                  />
                )}

                {story.type === "video" && (
                  <div className="absolute bottom-2 left-2">
                    <Play size={17} className="text-white fill-white" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => excluir(story.id)}
                  className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-2"
                  aria-label="Excluir story"
                >
                  <Trash2 size={14} />
                </button>

                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2">

                  <p className="text-[9px] text-white">
                    {new Date(story.createdAt).toLocaleTimeString(
                      "pt-BR",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </p>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

      <p className="text-[10px] text-muted-foreground leading-relaxed">
        Os stories ficam disponíveis por 24 horas. Você pode excluir
        qualquer publicação antes desse prazo.
      </p>

    </div>
  );
}

/* =====================================================
   VISUALIZADOR DE STORIES
===================================================== */

export function ProviderStoryViewer({
  providerId,
  onClose,
}: {
  providerId: number;
  onClose: () => void;
}) {
  const [stories, setStories] = useState<ProviderStory[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);

  const currentStory = stories[index];

  useEffect(() => {
    setStories(getProviderStories(providerId));
  }, [providerId]);

  const irPara = (novoIndex: number) => {
    if (novoIndex >= stories.length) {
      onClose();
      return;
    }

    if (novoIndex < 0) {
      setIndex(0);
      return;
    }

    setIndex(novoIndex);
    setProgress(0);
    setPaused(false);
  };

  const proximo = () => irPara(index + 1);

  const anterior = () => irPara(index - 1);

  useEffect(() => {
    if (!currentStory || paused) return;

    const inicio = Date.now() - progress * 50;

    const duracao = currentStory.type === "video"
      ? 15000
      : 5000;

    const intervalo = window.setInterval(() => {
      const decorrido = Date.now() - inicio;
      const novoProgresso = Math.min(
        (decorrido / duracao) * 100,
        100
      );

      setProgress(novoProgresso);

      if (novoProgresso >= 100) {
        setIndex((anteriorIndex) => {
          if (anteriorIndex + 1 >= stories.length) {
            return anteriorIndex;
          }

          return anteriorIndex + 1;
        });

        setProgress(0);
      }
    }, 50);

    return () => window.clearInterval(intervalo);
  }, [index, paused, currentStory, stories.length]);

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center">

      <div className="relative w-full max-w-md h-full max-h-[900px] bg-black overflow-hidden">

        {/* PROGRESSO */}

        <div className="absolute top-3 left-3 right-3 z-30 flex gap-1">

          {stories.map((story, i) => (
            <div
              key={story.id}
              className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
            >

              <div
                className="h-full bg-white transition-none"
                style={{
                  width:
                    i < index
                      ? "100%"
                      : i === index
                        ? `${progress}%`
                        : "0%",
                }}
              />

            </div>
          ))}

        </div>

        {/* CABEÇALHO */}

        <div className="absolute top-7 left-4 right-4 z-30 flex items-center justify-end">

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white"
            aria-label="Fechar stories"
          >
            <X size={22} />
          </button>

        </div>

        {/* MÍDIA */}

        {currentStory.type === "image" ? (
          <img
            src={currentStory.media}
            alt={currentStory.caption || "Story"}
            className="w-full h-full object-contain"
          />
        ) : (
          <video
            ref={videoRef}
            src={currentStory.media}
            autoPlay
            playsInline
            muted={false}
            className="w-full h-full object-contain"
            onEnded={proximo}
          />
        )}

        {/* LEGENDA */}

        {currentStory.caption && (
          <div className="absolute bottom-12 left-5 right-5 z-20">

            <p className="text-white text-sm font-semibold drop-shadow-lg">
              {currentStory.caption}
            </p>

          </div>
        )}

        {/* NAVEGAÇÃO */}

        <div className="absolute inset-0 z-10 flex">

          <button
            type="button"
            onClick={anterior}
            className="w-1/3 h-full"
            aria-label="Story anterior"
          />

          <button
            type="button"
            onClick={() => setPaused(!paused)}
            className="w-1/3 h-full"
            aria-label={paused ? "Continuar story" : "Pausar story"}
          />

          <button
            type="button"
            onClick={proximo}
            className="w-1/3 h-full"
            aria-label="Próximo story"
          />

        </div>

        {/* CONTROLE DE PAUSA */}

        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="absolute bottom-4 right-4 z-30 bg-black/40 text-white p-2 rounded-full"
          aria-label={paused ? "Continuar" : "Pausar"}
        >
          {paused ? (
            <Play size={17} />
          ) : (
            <Pause size={17} />
          )}
        </button>

      </div>

    </div>
  );
}
