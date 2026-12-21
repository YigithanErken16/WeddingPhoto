import { useCallback, useEffect, useMemo, useState } from 'react';
import { deletePhoto, downloadArchive, listPhotos, setPhotoLike } from './api';
import { COUPLE_NAMES, REFRESH_INTERVAL_MS, SUBTITLE } from './config';
import { buildAlbums, readStorage, saveBlob, writeStorage } from './utils';
import Album from './components/Album';
import AlbumList from './components/AlbumList';
import Lightbox from './components/Lightbox';
import QrModal from './components/QrModal';
import ThanksOverlay from './components/ThanksOverlay';
import UploadCard from './components/UploadCard';
import WelcomeScreen from './components/WelcomeScreen';
import './App.css';

const showAdminError = (err) =>
    alert(err.response?.status === 401 ? 'Hatalı şifre!' : 'İşlem başarısız oldu. Lütfen tekrar deneyin.');

export default function App() {
    const [photos, setPhotos] = useState([]);
    const [likedIds, setLikedIds] = useState(() => readStorage('localStorage', 'wedding_likes', []));
    const [selectedAlbum, setSelectedAlbum] = useState(null);
    const [openPhotoId, setOpenPhotoId] = useState(null);
    const [showWelcome, setShowWelcome] = useState(() => !readStorage('sessionStorage', 'wedding_seen_welcome', false));
    const [showQR, setShowQR] = useState(false);
    const [showThanks, setShowThanks] = useState(false);

    const refresh = useCallback(async () => {
        try {
            setPhotos(await listPhotos());
        } catch (err) {
            console.error('Liste alınamadı:', err);
        }
    }, []);

    useEffect(() => {
        document.title = `${COUPLE_NAMES} — Düğün Anıları`;
        const firstLoad = setTimeout(refresh, 0);
        const intervalId = setInterval(refresh, REFRESH_INTERVAL_MS);
        return () => {
            clearTimeout(firstLoad);
            clearInterval(intervalId);
        };
    }, [refresh]);

    useEffect(() => {
        if (!showThanks) return;
        const timeoutId = setTimeout(() => setShowThanks(false), 2600);
        return () => clearTimeout(timeoutId);
    }, [showThanks]);

    // Albümün son fotoğrafı silinirse albumPhotos undefined olur ve ana sayfa gösterilir
    const albums = useMemo(() => buildAlbums(photos), [photos]);
    const albumPhotos = albums.get(selectedAlbum);
    const closeLightbox = useCallback(() => setOpenPhotoId(null), []);

    const handleWelcomeClose = () => {
        setShowWelcome(false);
        writeStorage('sessionStorage', 'wedding_seen_welcome', true);
    };

    const handleUploaded = (allSucceeded) => {
        refresh();
        if (allSucceeded) setShowThanks(true);
    };

    const handleLike = async (id) => {
        const liked = !likedIds.includes(id);
        try {
            await setPhotoLike(id, liked);
            const updated = liked ? [...likedIds, id] : likedIds.filter((p) => p !== id);
            setLikedIds(updated);
            writeStorage('localStorage', 'wedding_likes', updated);
            refresh();
        } catch (err) {
            console.error('Beğeni kaydedilemedi:', err);
        }
    };

    const handleDownload = async ({ id, imageUrl }) => {
        try {
            const response = await fetch(imageUrl);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            saveBlob(await response.blob(), `dugun_fotografi_${id}.jpg`);
        } catch {
            window.open(imageUrl, '_blank', 'noopener');
        }
    };

    const handleDelete = async (id) => {
        const password = window.prompt('Silme şifresi:');
        if (!password) return;
        try {
            await deletePhoto(id, password);
            if (openPhotoId === id) closeLightbox();
            refresh();
        } catch (err) {
            showAdminError(err);
        }
    };

    const handleDownloadAll = async () => {
        const password = window.prompt('Admin şifresi:');
        if (!password) return;
        try {
            saveBlob(await downloadArchive(password), 'dugun_fotograflari.zip');
        } catch (err) {
            showAdminError(err);
        }
    };

    const photoActions = { likedIds, onLike: handleLike, onDownload: handleDownload, onDelete: handleDelete };

    return (
        <div className="app-container">
            {showWelcome && <WelcomeScreen onClose={handleWelcomeClose} />}
            {showThanks && <ThanksOverlay />}
            {showQR && <QrModal onClose={() => setShowQR(false)} />}
            {albumPhotos?.some((p) => p.id === openPhotoId) && (
                <Lightbox photos={albumPhotos} photoId={openPhotoId} onChange={setOpenPhotoId}
                          onClose={closeLightbox} {...photoActions} />
            )}

            <header className="header-section">
                <div className="title-group">
                    <h1 className="main-title">{COUPLE_NAMES}</h1>
                    <p className="couple-subtitle">{SUBTITLE}</p>
                    {photos.length > 0 && <p className="photo-counter">🎉 {photos.length} anı paylaşıldı</p>}
                </div>
                <button onClick={() => setShowQR(true)} className="btn-qr">📲 Paylaş</button>
            </header>

            <UploadCard onUploaded={handleUploaded} />
            <div className="divider" />

            {albumPhotos ? (
                <Album name={selectedAlbum} photos={albumPhotos} onBack={() => setSelectedAlbum(null)}
                       onOpen={setOpenPhotoId} {...photoActions} />
            ) : (
                <AlbumList albums={albums} onSelect={setSelectedAlbum} />
            )}

            <footer className="footer">
                <button onClick={handleDownloadAll} className="btn-admin-minimal">📦 Arşivi İndir (Admin)</button>
                <p className="footer-credit">Made by Yiğithan Erken</p>
            </footer>
        </div>
    );
}
