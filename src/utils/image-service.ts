import astroSharp from "astro/assets/services/sharp";
import sharp from "sharp";

// Astro interpreta contain como inside. Las tarjetas necesitan márgenes
// para conservar la foto completa y la proporción publicada en Open Graph.
const service: typeof astroSharp = {
  ...astroSharp,
  async transform(input, options, config, logger) {
    const { width, height, format, background, fit } = options;
    if (
      width === 1200 &&
      height === 630 &&
      format === "jpg" &&
      fit === "contain" &&
      typeof background === "string"
    ) {
      const data = await sharp(input)
        .rotate()
        .resize({ width, height, fit: "contain", background })
        .flatten({ background })
        .jpeg({
          quality: typeof options.quality === "number" ? options.quality : 83,
        })
        .toBuffer();
      return { data, format };
    }
    return astroSharp.transform(input, options, config, logger);
  },
};
export default service;
