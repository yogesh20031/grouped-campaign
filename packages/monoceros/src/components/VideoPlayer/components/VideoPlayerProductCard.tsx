import { cn } from "../../../lib/utils";
import { ChevronRight, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export interface VideoPlayerProduct {
  id: string;
  name: string;
  price: string;
  imageUrl?: string;
}

interface VideoPlayerProductCardProps {
  product?: VideoPlayerProduct | null;
  actionLabel: string;
  isFullscreen: boolean;
  controlsVisible: boolean;
  onAction: (product: VideoPlayerProduct) => void;
}

export const VideoPlayerProductCard = ({
  product,
  actionLabel,
  isFullscreen,
  controlsVisible,
  onAction,
}: VideoPlayerProductCardProps) => {
  return (
    <AnimatePresence mode="wait">
      {product && (
        <motion.div
          key={product.id}
          className={cn(
            "absolute right-3 z-20 transition-[bottom] duration-300",
            controlsVisible ? "bottom-12" : "bottom-2",
            isFullscreen && (controlsVisible ? "bottom-16" : "bottom-4"),
          )}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          data-testid="product-card"
        >
          <button
            type="button"
            onClick={() => onAction(product)}
            aria-label={actionLabel}
            data-testid="product-action-button"
            className={cn(
              "group/product flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-black/10 py-1.5 pr-1.5 pl-2 text-left backdrop-blur-xs transition-colors hover:bg-black/30 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none",
              isFullscreen && "gap-3 py-2 pr-2 pl-3",
            )}
          >
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className={cn(
                  "size-9 rounded-2xl object-cover",
                  isFullscreen && "size-13",
                )}
              />
            ) : (
              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500 to-orange-600",
                  isFullscreen && "size-13",
                )}
              >
                <ShoppingBag
                  className={cn("size-4 text-white", isFullscreen && "size-6")}
                />
              </div>
            )}

            <div className="flex min-w-0 flex-col leading-tight">
              <span
                className={cn(
                  "max-w-28 truncate text-sm font-semibold text-white",
                  isFullscreen && "max-w-48 text-base",
                )}
                data-testid="product-name"
              >
                {product.name}
              </span>
              <span
                className={cn(
                  "text-xs text-white/60",
                  isFullscreen && "text-sm",
                )}
                data-testid="product-price"
              >
                {product.price}
              </span>
            </div>

            <span
              aria-hidden
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors group-hover/product:bg-white/20",
                isFullscreen && "size-10",
              )}
            >
              <ChevronRight
                className={cn("size-4", isFullscreen && "size-5")}
              />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
