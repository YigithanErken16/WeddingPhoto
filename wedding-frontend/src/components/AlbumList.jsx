import { TOP_RATED_ALBUM } from '../config';

export default function AlbumList({ albums, onSelect }) {
    return (
        <div className="main-albums">
            <h2 className="section-title">Misafir Albümleri</h2>
            {albums.size === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📷</div>
                    <p className="empty-text">Henüz fotoğraf yok.<br />İlk anıyı sen paylaş!</p>
                </div>
            ) : (
                <div className="folder-container">
                    {[...albums].map(([name, photos]) => {
                        const isTop = name === TOP_RATED_ALBUM;
                        return (
                            <button key={name} onClick={() => onSelect(name)}
                                    className={`folder-card ${isTop ? 'folder-card-top' : ''}`}>
                                <div className="folder-icon">{isTop ? '⭐' : '💌'}</div>
                                <div className="folder-name">{name}</div>
                                <div className="folder-count">{photos.length} Fotoğraf</div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
