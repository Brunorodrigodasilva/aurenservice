import { useEffect, useRef } from "react";
import { MotionConfig, motion } from "motion/react";
import { Wrench } from "lucide-react";

const SPLASH_DURATION_MS = 2600;

function SplashScreen({ onNext }: { onNext: () => void }) {
  // Guarda o callback mais recente numa ref: o timer roda uma única vez,
  // mesmo que o pai passe uma função nova a cada render.
  const onNextRef = useRef(onNext);

  useEffect(() => {
    onNextRef.current = onNext;
  }, [onNext]);

  useEffect(() => {
    const timer = window.setTimeout(() => onNextRef.current(), SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{
          background: "linear-gradient(145deg,#1E3A8A 0%,#1D4ED8 55%,#2563EB 100%)",
        }}
        role="status"
        aria-label="Carregando AurenService"
      >
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          className="flex flex-col items-center gap-4"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/25 bg-white/15 shadow-2xl backdrop-blur">
            <Wrench size={44} className="text-white" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <div className="text-center">
            <h1
              className="text-4xl font-extrabold tracking-tight text-white"
              style={{ fontFamily: "'Plus Jakarta Sans',sans-serif" }}
            >
              Auren
            </h1>

            <p className="mt-0.5 text-base font-medium uppercase tracking-widest text-blue-200">
              Service
            </p>
          </div>

          <p className="text-sm font-medium text-blue-200">Serviços que funcionam</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
          className="absolute bottom-16 flex gap-2"
          aria-hidden="true"
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-2 w-2 rounded-full bg-blue-300"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </motion.div>
      </div>
    </MotionConfig>
  );
}

export default SplashScreen;
