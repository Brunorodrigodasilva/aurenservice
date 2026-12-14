import { Star } from "lucide-react";

type StarRowProps = {
  rating: number;
  size?: number;
  /** false (padrão): arredonda para a estrela inteira mais próxima, como antes. true: mostra estrela parcial (4,4 → 4 estrelas e 40% da quinta). */
  precise?: boolean;
};

function StarRow({ rating, size = 11, precise = false }: StarRowProps) {
  const value = Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : 0;

  return (
    <div
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`Nota ${value.toFixed(1).replace(".", ",")} de 5`}
    >
      {[1, 2, 3, 4, 5].map((s) => {
        const fill = precise
          ? Math.min(1, Math.max(0, value - (s - 1)))
          : s <= Math.round(value)
            ? 1
            : 0;

        return (
          <span
            key={s}
            className="relative inline-block"
            style={{ width: size, height: size }}
            aria-hidden="true"
          >
            <Star
              size={size}
              className="absolute inset-0 fill-muted-foreground/25 text-muted-foreground/25"
            />

            {fill > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star size={size} className="fill-yellow-400 text-yellow-400" />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export default StarRow;
