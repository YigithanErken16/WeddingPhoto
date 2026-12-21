import { useEffect, useRef } from 'react';
import PhotoActions from './PhotoActions';

const SWIPE_THRESHOLD_PX = 50;

export default function Lightbox({ photos, photoId, likedIds, onChange, onClose, ...actions }) {
    const touchStartX = useRef(null);
    const index = photos.findIndex((p) => p.id === photoId);
    const photo = photos[index];
    const prevId = photos[index - 1]?.id;
    const nextId = photos[index + 1]?.id;

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft' && prevId) onChange(prevId);
            if (e.key === 'ArrowRight' && nextId) onChange(nextId);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [prevId, nextId, onChange, onClose]);

    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (diff < -SWIPE_THRESHOLD_PX && nextId) onChange(nextId);
        if (diff > SWIPE_THRESHOLD_PX && prevId) onChange(prevId);
    };

    return (
        <div className="lightbox-overlay" onClick={onClose}>
            <div className="lightbox-content" role="dialog" aria-label="Fotoğraf"
                 onClick={(e) => e.stopPropagation()}
                 onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
                 onTouchEnd={handleTouchEnd}>
                <button className="lightbox-close" aria-label="Kapat" onClick={onClose}>✕</button>
                {prevId && (
                    <button className="lightbox-nav lightbox-prev" aria-label="Önceki"
                            onClick={() => onChange(prevId)}>‹</button>
                )}
                <img src={photo.imageUrl} alt={`${photo.uploaderName} tarafından paylaşılan fotoğraf`}
                     className="lightbox-img" />
                {nextId && (
                    <button className="lightbox-nav lightbox-next" aria-label="Sonraki"
                            onClick={() => onChange(nextId)}>›</button>
                )}
                <div className="lightbox-bar">
                    <span className="lightbox-uploader">📷 {photo.uploaderName || 'Bilinmeyen'}</span>
                    <div className="lightbox-actions">
                        <PhotoActions photo={photo} liked={likedIds.includes(photo.id)} {...actions} />
                    </div>
                    <span className="lightbox-counter">{index + 1} / {photos.length}</span>
                </div>
            </div>
        </div>
    );
}
