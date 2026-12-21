import { TOP_RATED_ALBUM, TOP_RATED_MIN_LIKES } from './config';

// Fotoğrafları yükleyen kişiye göre albümlere ayırır, en beğenilenleri başa koyar
export function buildAlbums(photos) {
    const byGuest = new Map();
    for (const photo of [...photos].sort((a, b) => a.id - b.id)) {
        const name = photo.uploaderName || 'Bilinmeyen';
        if (!byGuest.has(name)) byGuest.set(name, []);
        byGuest.get(name).push(photo);
    }

    const topRated = photos
        .filter((p) => p.likeCount >= TOP_RATED_MIN_LIKES)
        .sort((a, b) => b.likeCount - a.likeCount);

    return new Map(topRated.length ? [[TOP_RATED_ALBUM, topRated], ...byGuest] : byGuest);
}

export function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

// Tarayıcı depolamayı engellerse (gizli sekme vb.) uygulama çalışmaya devam eder
export function readStorage(storage, key, fallback) {
    try {
        return JSON.parse(window[storage].getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

export function writeStorage(storage, key, value) {
    try {
        window[storage].setItem(key, JSON.stringify(value));
    } catch {
        // Kaydedilemese de sorun değil
    }
}
