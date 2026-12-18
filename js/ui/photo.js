// Each photo exists in two sizes: full (≈1100 px) for the gallery and "_s" (≈480 px) for cards and thumbnails.
export const photoHtml = (photoId, { small = false, alt = "" } = {}) =>
  `<img src="img/${photoId}${small ? "_s" : ""}.jpg" alt="${alt}" loading="lazy">`;
