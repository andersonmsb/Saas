const { Jimp } = require('jimp');
const path = require('path');

async function removeBackground() {
  try {
    const logoRelPath = 'public/logo.png';
    const logoPath = path.resolve(__dirname, logoRelPath);
    const image = await Jimp.read(logoPath);

    // Jimp v1 scan works differently or we can iterate
    image.scan(0, 0, image.bitmap.width, image.bitmap.height, (x, y, idx) => {
      const red = image.bitmap.data[idx + 0];
      const green = image.bitmap.data[idx + 1];
      const blue = image.bitmap.data[idx + 2];
      
      // Se o pixel for quase branco, torna-o transparente
      if (red > 245 && green > 245 && blue > 245) {
        image.bitmap.data[idx + 3] = 0; // Alpha channel to 0
      }
    });

    await image.write(logoPath);
    console.log('Fundo removido com sucesso!');
  } catch (err) {
    console.error('Erro ao processar imagem:', err);
  }
}

removeBackground();
