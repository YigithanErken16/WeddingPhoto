import { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { uploadPhoto } from '../api';
import { MAX_FILES } from '../config';

const COMPRESSION_OPTIONS = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true };

export default function UploadCard({ onUploaded }) {
    const [name, setName] = useState('');
    const [files, setFiles] = useState([]);
    const [progress, setProgress] = useState(null); // { current, total } | null

    const handleSelect = (e) => {
        const selected = Array.from(e.target.files);
        e.target.value = ''; // Aynı dosyalar tekrar seçilebilsin
        if (selected.length > MAX_FILES) {
            alert(`En fazla ${MAX_FILES} fotoğraf seçebilirsiniz. Lütfen tekrar seçin.`);
            return;
        }
        setFiles(selected);
    };

    const handleUpload = async () => {
        if (!files.length || !name.trim()) {
            alert('Lütfen isminizi yazın ve fotoğraf seçin!');
            return;
        }

        let uploaded = 0;
        try {
            for (const file of files) {
                setProgress({ current: uploaded + 1, total: files.length });
                await uploadPhoto(await imageCompression(file, COMPRESSION_OPTIONS), name);
                uploaded++;
            }
            setName('');
            setFiles([]);
            onUploaded(true);
        } catch (err) {
            console.error('Yükleme hatası:', err);
            // Yüklenenleri listeden çıkar ki tekrar denenince iki kez yüklenmesin
            setFiles(files.slice(uploaded));
            onUploaded(false);
            alert(`${files.length} fotoğraftan ${uploaded} tanesi yüklendi. Kalanlar için tekrar Gönder'e basın.`);
        } finally {
            setProgress(null);
        }
    };

    return (
        <div className="upload-card">
            <input type="text" placeholder="Adınız Soyadınız" aria-label="Adınız Soyadınız" maxLength={60}
                   value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            <label className="file-label">
                {files.length > 0 ? `📎 ${files.length} fotoğraf seçildi` : '📂 Fotoğrafları Seç (Çoklu)'}
                <input type="file" multiple accept="image/*" onChange={handleSelect}
                       disabled={!!progress} className="visually-hidden" />
            </label>
            <button onClick={handleUpload} disabled={!!progress} className="btn-primary">
                {progress ? 'Yükleniyor...' : 'Gönder ✨'}
            </button>
            {progress && (
                <div className="progress-container">
                    <div className="progress-bar-bg">
                        <div className="progress-bar-fill"
                             style={{ width: `${(progress.current / progress.total) * 100}%` }} />
                    </div>
                    <p className="progress-text">{progress.current} / {progress.total} yükleniyor</p>
                </div>
            )}
        </div>
    );
}
