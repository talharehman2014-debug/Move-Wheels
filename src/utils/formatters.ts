export function formatPKR(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rs. 0';
  return `Rs. ${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatShortPKR(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rs. 0';
  if (amount >= 10000000) {
    const crore = amount / 10000000;
    return `Rs. ${crore.toFixed(2).replace(/\.00$/, '')} Crore`;
  }
  if (amount >= 100000) {
    const lacs = amount / 100000;
    return `Rs. ${lacs.toFixed(1).replace(/\.0$/, '')} Lacs`;
  }
  return formatPKR(amount);
}

export function formatKm(km: number): string {
  if (!Number.isFinite(km)) return '0 km';
  return `${Math.round(km).toLocaleString('en-US')} km`;
}

export function formatEngineCc(cc: number, fuelType?: string): string {
  if (fuelType === 'Electric' || cc === 0) return 'Electric';
  return `${cc.toLocaleString('en-US')} cc`;
}

export function normalizePakistanPhone(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+92')) return cleaned;
  if (cleaned.startsWith('92') && cleaned.length >= 11) return `+${cleaned}`;
  if (cleaned.startsWith('03')) return `+92${cleaned.slice(1)}`;
  return cleaned;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizePakistanPhone(phone).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function isValidPakistanPhone(phone: string): boolean {
  return /^(\+92|0)[0-9\- ]{8,18}$/.test(phone.trim());
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function formatDateDisplay(value: any): string {
  if (!value) return 'Recently';
  try {
    const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}

export function compressImageFile(file: File, maxDim = 960, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Only image files (JPG, PNG, WebP) are allowed.'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Image file must be under 10 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
