export default function PhotoActions({ photo, liked, onLike, onDownload, onDelete }) {
    return (
        <>
            <button onClick={() => onLike(photo.id)} aria-pressed={liked} aria-label="Beğen"
                    className={`btn-text-like ${liked ? 'active' : ''}`}>
                {liked ? '💖' : '❤️'} {photo.likeCount}
            </button>
            <button onClick={() => onDownload(photo)} className="btn-text-download">⬇️ İndir</button>
            <button onClick={() => onDelete(photo.id)} className="btn-text-delete">SİL</button>
        </>
    );
}
