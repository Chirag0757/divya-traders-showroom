const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const root = path.resolve(__dirname, 'public/panoramas');
const out = path.join(root, 'masks-safe');
fs.mkdirSync(out, { recursive: true });
(async () => {
  for (const name of ['living-room', 'hall', 'kitchen', 'bathroom', 'terrace', 'garden', 'bedroom']) {
    const safeBuf = await sharp(path.join(root, 'masks', name + '.png'))
      .greyscale()
      .toColourspace('b-w')
      .blur(0.9)
      .greyscale()
      .toColourspace('b-w')
      .raw()
      .toBuffer({ resolveWithObject: true });
    await sharp(safeBuf.data, { raw: { width: safeBuf.info.width, height: safeBuf.info.height, channels: 1 } })
      .toColourspace('b-w')
      .png({ compressionLevel: 9 })
      .toFile(path.join(out, name + '.png'));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});


