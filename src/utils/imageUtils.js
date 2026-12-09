/**
 * Comprime y redimensiona imágenes en el navegador usando Canvas para que puedan
 * guardarse de forma ligera y rápida en PostgreSQL/Neon sin depender de servicios externos.
 */
export function comprimirImagenArchivo(archivo, { maxAncho = 1200, maxAlto = 900, calidad = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!archivo || !archivo.type.startsWith('image/')) {
      reject(new Error('Selecciona un archivo de imagen válido (JPG, PNG o WEBP).'));
      return;
    }

    if (archivo.size > 8 * 1024 * 1024) {
      reject(new Error('La imagen supera el máximo de 8 MB antes de comprimir.'));
      return;
    }

    const lector = new FileReader();
    lector.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(1, maxAncho / width, maxAlto / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', calidad);
        resolve(dataUrl);
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}
