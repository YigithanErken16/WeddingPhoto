import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import imageCompression from 'browser-image-compression';
import { QRCodeSVG } from 'qrcode.react';
import './App.css';

function App() {
    const [photos, setPhotos] = useState([]);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [uploaderName, setUploaderName] = useState("");
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [likedPhotos, setLikedPhotos] = useState([]);
    const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
    const [showQR, setShowQR] = useState(false);
    const [lightboxPhoto, setLightboxPhoto] = useState(null);
    const [showWelcome, setShowWelcome] = useState(true);   // YENİ
    const [showThanks, setShowThanks] = useState(false);     // YENİ

    const touchStartX = useRef(null); // YENİ - swipe için

    const isLocal = window.location.hostname === "localhost" ||
        window.location.hostname.startsWith("192.168.") ||
        window.location.hostname === "127.0.0.1";

    const API_BASE_URL = isLocal
        ? `http://${window.location.hostname}:8080/rest/api/photo`
        : `https://weddingphoto-production-a716.up.railway.app/rest/api/photo`;

    const fetchPhotos = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/list`);
            setPhotos(res.data);
        } catch (err) {
            console.error("Liste alınamadı:", err);
        }
    };

    useEffect(() => {
        fetchPhotos();
        const intervalId = setInterval(fetchPhotos, 15000);
        const storedLikes = JSON.parse(localStorage.getItem('wedding_likes')) || [];
        setLikedPhotos(storedLikes);

        const seenWelcome = sessionStorage.getItem('wedding_seen_welcome');
        if (seenWelcome) setShowWelcome(false);

        return () => clearInterval(intervalId);
    }, []);

    const closeWelcome = () => {
        setShowWelcome(false);
        sessionStorage.setItem('wedding_seen_welcome', '1');
    };

    const sortedPhotos = [...photos].sort((a, b) => a.id - b.id);
    const groupedPhotos = sortedPhotos.reduce((acc, photo) => {
        const name = photo.uploaderName || "Bilinmeyen";
        if (!acc[name]) acc[name] = [];
        acc[name].push(photo);
        return acc;
    }, {});

    const topRated = photos.filter(p => (p.likeCount || 0) >= 3).sort((a, b) => b.likeCount - a.likeCount);
    if (topRated.length > 0) groupedPhotos["🏆 En Beğenilenler"] = topRated;

    const currentList = selectedFolder ? (groupedPhotos[selectedFolder] || []) : [];
    const lightboxIndex = lightboxPhoto ? currentList.findIndex(p => p.id === lightboxPhoto.id) : -1;

    const goNext = () => {
        if (lightboxIndex < currentList.length - 1) setLightboxPhoto(currentList[lightboxIndex + 1]);
    };
    const goPrev = () => {
        if (lightboxIndex > 0) setLightboxPhoto(currentList[lightboxIndex - 1]);
    };

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape') setLightboxPhoto(null);
            if (e.key === 'ArrowRight') goNext();
            if (e.key === 'ArrowLeft') goPrev();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [lightboxPhoto, selectedFolder]);

    // Swipe desteği (YENİ)
    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };
    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(diff) > 50) {
            if (diff < 0) goNext();
            else goPrev();
        }
        touchStartX.current = null;
    };

    const handleUpload = async () => {
        if (!selectedFiles.length || !uploaderName) {
            alert("Lütfen isminizi yazın ve fotoğraf seçin!");
            return;
        }
        if (selectedFiles.length > 20) {
            alert("En fazla 20 fotoğraf seçebilirsiniz. Lütfen tekrar seçin.");
            setSelectedFiles([]);
            return;
        }
        setLoading(true);
        setUploadProgress({ current: 0, total: selectedFiles.length });

        try {
            for (let i = 0; i < selectedFiles.length; i++) {
                setUploadProgress({ current: i + 1, total: selectedFiles.length });
                const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true };
                const compressedFile = await imageCompression(selectedFiles[i], options);

                const formData = new FormData();
                formData.append("file", compressedFile);
                formData.append("uploaderName", uploaderName);
                await axios.post(`${API_BASE_URL}/upload`, formData);
            }
            setUploaderName("");
            setSelectedFiles([]);
            fetchPhotos();

            // Teşekkür animasyonu (YENİ) - alert yerine
            setShowThanks(true);
            setTimeout(() => setShowThanks(false), 2600);
        } catch (err) {
            alert("Yükleme hatası oluştu.");
        } finally {
            setLoading(false);
            setUploadProgress({ current: 0, total: 0 });
        }
    };

    const handleLike = async (id) => {
        const isLiked = likedPhotos.includes(id);
        try {
            await axios.post(`${API_BASE_URL}/${isLiked ? 'unlike' : 'like'}/${id}`);
            const updatedLikes = isLiked ? likedPhotos.filter(p => p !== id) : [...likedPhotos, id];
            setLikedPhotos(updatedLikes);
            localStorage.setItem('wedding_likes', JSON.stringify(updatedLikes));

            // Lightbox açıksa, içindeki sayıyı da anında güncelle
            setLightboxPhoto(prev => {
                if (prev && prev.id === id) {
                    return { ...prev, likeCount: (prev.likeCount || 0) + (isLiked ? -1 : 1) };
                }
                return prev;
            });

            fetchPhotos();
        } catch (err) { console.error(err); }
    };

    const handleDownloadSingle = async (url, id) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.setAttribute('download', `ilayda_tufan_${id}.jpg`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(blobUrl);
        } catch (err) {
            window.open(url, '_blank');
        }
    };

    const handleDownloadAll = async () => {
        const password = window.prompt("Admin şifresi:");
        if (!password) return;

        try {
            const res = await axios.get(`${API_BASE_URL}/download-all`, {
                params: { adminPassword: password },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'ilayda_tufan_arsiv.zip');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            if (err.response?.status === 401) alert("Hatalı şifre!");
            else alert("Hata oluştu.");
        }
    };

    const handleDelete = (id) => {
        const password = window.prompt("Silme şifresi:");
        if (!password) return;
        axios.delete(`${API_BASE_URL}/delete/${id}`, { params: { adminPassword: password } })
            .then(() => {
                if (lightboxPhoto?.id === id) setLightboxPhoto(null);
                fetchPhotos();
            })
            .catch(err => {
                if (err.response?.status === 401) {
                    alert("Hatalı şifre!");
                } else if (err.response?.status === 200 || err.response?.status === 204) {
                    // Aslında başarılı, sadece parse hatası
                    if (lightboxPhoto?.id === id) setLightboxPhoto(null);
                    fetchPhotos();
                } else {
                    // Yine de sayfayı yenile, çoğunlukla silinmiş olur
                    if (lightboxPhoto?.id === id) setLightboxPhoto(null);
                    fetchPhotos();
                }
            });
    };

    // Klasör artık boşsa (son foto silindiyse) ana sayfaya dön
    useEffect(() => {
        if (selectedFolder && photos.length > 0 && !groupedPhotos[selectedFolder]) {
            setSelectedFolder(null);
        } else if (selectedFolder && photos.length === 0) {
            setSelectedFolder(null);
        }
    }, [photos]);

    return (
        <div className="app-container">

            {/* WELCOME EKRANI (YENİ) */}
            {showWelcome && (
                <div className="welcome-overlay">
                    <div className="welcome-card">
                        <div className="welcome-icon">💍</div>
                        <h1 className="welcome-title">İlayda & Tufan</h1>
                        <p className="welcome-subtitle">5 Temmuz 2026 · Düğün Anıları 💍</p>
                        <p className="welcome-text">
                            Bu özel günde çektiğiniz anıları bizimle paylaşın.
                            Fotoğraflarınızı yükleyin, diğer misafirlerin paylaştıklarını
                            görün ve en sevdiklerinizi beğenin!
                        </p>
                        <button className="btn-primary" onClick={closeWelcome}>
                            Anılara Katıl ✨
                        </button>
                    </div>
                </div>
            )}

            {/* TEŞEKKÜR ANİMASYONU (YENİ) */}
            {showThanks && (
                <div className="thanks-overlay">
                    <div className="thanks-card">
                        <div className="thanks-icon">💛</div>
                        <p className="thanks-title">Teşekkürler!</p>
                        <p className="thanks-text">Anınız paylaşıldı</p>
                    </div>
                </div>
            )}

            {/* LIGHTBOX */}
            {lightboxPhoto && (
                <div className="lightbox-overlay" onClick={() => setLightboxPhoto(null)}>
                    <div
                        className="lightbox-content"
                        onClick={e => e.stopPropagation()}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                    >
                        <button className="lightbox-close" onClick={() => setLightboxPhoto(null)}>✕</button>

                        {lightboxIndex > 0 && (
                            <button className="lightbox-nav lightbox-prev" onClick={goPrev}>‹</button>
                        )}

                        <img src={lightboxPhoto.imageUrl} alt="Tam ekran" className="lightbox-img" />

                        {lightboxIndex < currentList.length - 1 && (
                            <button className="lightbox-nav lightbox-next" onClick={goNext}>›</button>
                        )}

                        <div className="lightbox-bar">
                            <span className="lightbox-uploader">📷 {lightboxPhoto.uploaderName || "Bilinmeyen"}</span>
                            <div className="lightbox-actions">
                                <button onClick={() => handleLike(lightboxPhoto.id)}
                                        className={`btn-text-like ${likedPhotos.includes(lightboxPhoto.id) ? 'active' : ''}`}>
                                    {likedPhotos.includes(lightboxPhoto.id) ? '💖' : '❤️'} {lightboxPhoto.likeCount || 0}
                                </button>
                                <button onClick={() => handleDownloadSingle(lightboxPhoto.imageUrl, lightboxPhoto.id)}
                                        className="btn-text-download">⬇️ İndir</button>
                                <button onClick={() => handleDelete(lightboxPhoto.id)}
                                        className="btn-text-delete">SİL</button>
                            </div>
                            <span className="lightbox-counter">{lightboxIndex + 1} / {currentList.length}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* QR MODAL */}
            {showQR && (
                <div className="qr-overlay" onClick={() => setShowQR(false)}>
                    <div className="qr-card" onClick={e => e.stopPropagation()}>
                        <h2 className="qr-couple-names">İlayda & Tufan</h2>
                        <p className="qr-text">Anılarını bizimle paylaşarak bu özel günü ölümsüzleştir!</p>
                        <div className="qr-container">
                            <QRCodeSVG value={window.location.href} size={200} />
                        </div>
                        <button className="btn-secondary" onClick={() => setShowQR(false)}>Kapat</button>
                        <p style={{ fontSize: '10px', color: '#b89a6a', opacity: 0.5, letterSpacing: '0.08em', margin: '12px 0 0', fontFamily: "'Jost', sans-serif", fontWeight: 300 }}>
                            Made by Yiğithan Erken
                        </p>
                    </div>
                </div>
            )}

            {/* HEADER */}
            <div className="header-section">
                <div className="title-group">
                    <h1 className="main-title">İlayda & Tufan</h1>
                    <p className="couple-subtitle">5 Temmuz 2026 · Düğün Anıları 💍</p>
                    {photos.length > 0 && (
                        <p className="photo-counter">🎉 {photos.length} anı paylaşıldı</p>
                    )}
                </div>
                <button onClick={() => setShowQR(true)} className="btn-qr">📲 Paylaş</button>
            </div>
            <p style={{ fontSize: '11px', color: '#b89a6a', opacity: 0.45, letterSpacing: '0.08em', margin: '-10px 0 0', textAlign: 'center', fontFamily: "'Jost', sans-serif", fontWeight: 300 }}>
                Made by Yiğithan Erken
            </p>

            {/* UPLOAD */}
            <div className="upload-card">
                <input type="text" placeholder="Adınız Soyadınız" value={uploaderName}
                       onChange={e => setUploaderName(e.target.value)} className="input-field" />
                <label className="file-label">
                    {selectedFiles.length > 0 ? `📎 ${selectedFiles.length} fotoğraf seçildi` : "📂 Fotoğrafları Seç (Çoklu)"}
                    <input type="file" multiple accept="image/*"
                           onChange={e => setSelectedFiles(Array.from(e.target.files))} style={{ display: 'none' }} />
                </label>
                <button onClick={handleUpload} disabled={loading} className="btn-primary">
                    {loading ? "Yükleniyor..." : "Gönder ✨"}
                </button>
                {loading && (
                    <div className="progress-container">
                        <div className="progress-bar-bg">
                            <div className="progress-bar-fill"
                                 style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}>
                            </div>
                        </div>
                        <p style={{ textAlign: 'center', fontSize: 13, color: '#999', margin: '5px 0 0' }}>
                            {uploadProgress.current} / {uploadProgress.total} yüklendi
                        </p>
                    </div>
                )}
            </div>

            <div className="divider"></div>

            {selectedFolder && groupedPhotos[selectedFolder] ? (
                <div className="folder-detail">
                    <button onClick={() => setSelectedFolder(null)} className="btn-secondary">⟵ Geri Dön</button>
                    <h2 className="section-title">{selectedFolder}</h2>
                    <div className="photo-grid">
                        {groupedPhotos[selectedFolder].map(photo => (
                            <div key={photo.id} className="photo-card">
                                <img
                                    src={photo.imageUrl}
                                    alt="Anı"
                                    className="photo-img"
                                    onClick={() => setLightboxPhoto(photo)}
                                />
                                <div className="photo-actions">
                                    <button onClick={() => handleLike(photo.id)}
                                            className={`btn-text-like ${likedPhotos.includes(photo.id) ? 'active' : ''}`}>
                                        {likedPhotos.includes(photo.id) ? '💖' : '❤️'} {photo.likeCount || 0}
                                    </button>
                                    <button onClick={() => handleDownloadSingle(photo.imageUrl, photo.id)}
                                            className="btn-text-download">⬇️ İndir</button>
                                    <button onClick={() => handleDelete(photo.id)}
                                            className="btn-text-delete">SİL</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="main-albums">
                    <h2 className="section-title">Misafir Albümleri</h2>
                    {Object.keys(groupedPhotos).length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📷</div>
                            <p className="empty-text">Henüz fotoğraf yok.<br />İlk anıyı sen paylaş!</p>
                        </div>
                    ) : (
                        <div className="folder-container">
                            {Object.keys(groupedPhotos).sort((a, b) => a.includes("🏆") ? -1 : 1).map(name => (
                                <div key={name} onClick={() => setSelectedFolder(name)} className="folder-card"
                                     style={name.includes("🏆") ? { border: '1px solid #cba153', background: '#fff9f0' } : {}}>
                                    <div className="folder-icon">{name.includes("🏆") ? "⭐" : "💌"}</div>
                                    <div className="folder-name">{name}</div>
                                    <div className="folder-count">{groupedPhotos[name].length} Fotoğraf</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ADMIN */}
            <div style={{ marginTop: '50px', textAlign: 'center', opacity: 0.3 }}>
                <button onClick={handleDownloadAll} className="btn-admin-minimal">📦 Arşivi İndir (Admin)</button>
            </div>
        </div>
    );
}

export default App;