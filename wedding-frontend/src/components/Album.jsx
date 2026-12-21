import PhotoActions from './PhotoActions';

export default function Album({ name, photos, likedIds, onBack, onOpen, ...actions }) {
    return (
        <div className="folder-detail">
            <button onClick={onBack} className="btn-secondary">⟵ Geri Dön</button>
            <h2 className="section-title">{name}</h2>
            <div className="photo-grid">
                {photos.map((photo) => (
                    <div key={photo.id} className="photo-card">
                        <img src={photo.imageUrl} alt={`${photo.uploaderName} tarafından paylaşılan fotoğraf`}
                             loading="lazy" className="photo-img" onClick={() => onOpen(photo.id)} />
                        <div className="photo-actions">
                            <PhotoActions photo={photo} liked={likedIds.includes(photo.id)} {...actions} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
