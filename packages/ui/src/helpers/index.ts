export const resolveIconSrc = (icon: string | { src: string } | undefined) => {
  if (typeof icon === "string") {
    return icon;
  }

  if (icon && "src" in icon && typeof icon.src === "string") {
    return icon.src;
  }
};
