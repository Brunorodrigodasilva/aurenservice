import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight } from "lucide-react";

const SLIDES = [
  {
    title: "Conectando pessoas. Criando oportunidades.",
    desc: "Quem precisa encontra quem sabe fazer. O AurenService aproxima clientes e profissionais para transformar necessidades em oportunidades.",
    photo:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400&h=280&fit=crop&auto=format",
  },
  {
    title: "Seu trabalho merece ser valorizado.",
    desc: "Encontre oportunidades, mostre a qualidade do seu trabalho e construa sua reputação a cada serviço realizado.",
    photo:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=280&fit=crop&auto=format",
  },
  {
    title: "Cada serviço constrói o seu futuro.",
    desc: "Mais do que conectar clientes e profissionais, o AurenService cria caminhos para crescer, conquistar confiança e gerar novas oportunidades.",
    photo:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=280&fit=crop&auto=format",
  },
];

const SWIPE_DISTANCE = 60;

function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);

  const currentSlide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  // Pré-carrega as imagens para a troca de slide não piscar.
  useEffect(() => {
    SLIDES.forEach((slide) => {
      const image = new Image();
      image.src = slide.photo;
    });
  }, []);

  const next = () => (isLast ? onDone() : setStep((prev) => prev + 1));
  const previous = () => setStep((prev) => Math.max(0, prev - 1));

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col overflow-hidden bg-background text-foreground">
        {/* IMAGEM */}
        <div className="relative h-[48dvh] w-full overflow-hidden bg-muted">
          <AnimatePresence mode="wait">
            <motion.img
              key={step}
              src={currentSlide.photo}
              alt=""
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          <button
            type="button"
            onClick={onDone}
            className="absolute right-6 top-[calc(env(safe-area-inset-top)+1.5rem)] rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-sm"
          >
            Pular
          </button>
        </div>

        {/* CONTEÚDO */}
        <div className="flex flex-1 flex-col px-7 pb-[calc(env(safe-area-inset-bottom)+1.75rem)] pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.3 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -SWIPE_DISTANCE && !isLast) next();
                if (info.offset.x > SWIPE_DISTANCE) previous();
              }}
            >
              <h1 className="text-[28px] font-bold leading-tight text-foreground">
                {currentSlide.title}
              </h1>

              <p className="mt-4 text-[15px] leading-6 text-muted-foreground">
                {currentSlide.desc}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-auto">
            <div className="mb-6 flex items-center justify-between">
              <div
                className="flex items-center gap-2"
                role="group"
                aria-label={`Passo ${step + 1} de ${SLIDES.length}`}
              >
                {SLIDES.map((slide, index) => (
                  <motion.div
                    key={slide.title}
                    aria-current={index === step ? "step" : undefined}
                    animate={{
                      width: index === step ? 28 : 8,
                      opacity: index === step ? 1 : 0.35,
                    }}
                    className="h-2 rounded-full bg-primary"
                  />
                ))}
              </div>

              {step > 0 && (
                <button
                  type="button"
                  onClick={previous}
                  className="text-sm font-semibold text-muted-foreground"
                >
                  Voltar
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={next}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-[0.98]"
            >
              {isLast ? "Começar" : "Continuar"}
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default OnboardingScreen;
