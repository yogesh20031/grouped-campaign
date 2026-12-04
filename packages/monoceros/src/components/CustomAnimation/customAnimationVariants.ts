import type { Variants } from "motion/react";

export type AnimationDirection =
  "from-top" | "from-bottom" | "from-left" | "from-right";

export interface AnimationVariantsConfig {
  duration?: number;
  delay?: number;
  delayMultiplier?: number;
  ease?: [number, number, number, number];
}

const defaultConfig: Required<AnimationVariantsConfig> = {
  duration: 1,
  delay: 0.5,
  delayMultiplier: 0.2,
  ease: [0.25, 0.4, 0.25, 1],
};

const getTransition = (
  i: number,
  config: Required<AnimationVariantsConfig>,
) => ({
  duration: config.duration,
  delay: config.delay + i * config.delayMultiplier,
  ease: config.ease,
});

export const createAnimationVariants = (
  direction: AnimationDirection,
  config: AnimationVariantsConfig = {},
): Variants => {
  const mergedConfig = { ...defaultConfig, ...config };

  const getHiddenState = () => {
    switch (direction) {
      case "from-top":
        return { opacity: 0, y: -30 };
      case "from-bottom":
        return { opacity: 0, y: 30 };
      case "from-left":
        return { opacity: 0, x: -30 };
      case "from-right":
        return { opacity: 0, x: 30 };
    }
  };

  const getVisibleState = (i: number) => ({
    opacity: 1,
    y: 0,
    x: 0,
    transition: getTransition(i, mergedConfig),
  });

  return {
    hidden: getHiddenState(),
    visible: (i: number) => getVisibleState(i),
  } as const;
};

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: (i: number) => ({
    opacity: 1,
    transition: {
      duration: defaultConfig.duration,
      delay: defaultConfig.delay + i * defaultConfig.delayMultiplier,
      ease: defaultConfig.ease,
    },
  }),
};

export const fadeOutVariants: Variants = {
  hidden: { opacity: 1 },
  visible: (i: number) => ({
    opacity: 0,
    transition: {
      duration: defaultConfig.duration,
      delay: defaultConfig.delay + i * defaultConfig.delayMultiplier,
      ease: defaultConfig.ease,
    },
  }),
};

export type AnimationVariant = "fade-in" | "fade-out" | "custom";

export const getAnimationVariants = (
  variant: AnimationVariant | undefined,
  direction: AnimationDirection,
): Variants => {
  const variantMap: Record<
    AnimationVariant | "default",
    (direction: AnimationDirection) => Variants
  > = {
    "fade-in": () => fadeInVariants,
    "fade-out": () => fadeOutVariants,
    custom: (dir) => createAnimationVariants(dir),
    default: (dir) => createAnimationVariants(dir),
  };

  const selectedVariant = variant || "default";
  return variantMap[selectedVariant](direction);
};
