export async function compressImageToWebpBase64(file: File, maxWidth = 960, quality = 0.8): Promise<{ filename: string; contentType: string; dataBase64: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Canvas unavailable')); return; }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/webp', quality);
        const base64 = dataUrl.split(',')[1] ?? '';
        const stem = file.name.replace(/\.[^.]+$/, '');
        resolve({ filename: `${stem}.webp`, contentType: 'image/webp', dataBase64: base64 });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const res = String(reader.result);
      resolve(res.split(',')[1] ?? '');
    };
    reader.readAsDataURL(file);
  });
}
