import { QRCodeSVG } from 'qrcode.react';
import { COUPLE_NAMES } from '../config';

export default function QrModal({ onClose }) {
    return (
        <div className="qr-overlay" onClick={onClose}>
            <div className="qr-card" onClick={(e) => e.stopPropagation()}>
                <h2 className="qr-couple-names">{COUPLE_NAMES}</h2>
                <p className="qr-text">Anılarını bizimle paylaşarak bu özel günü ölümsüzleştir!</p>
                <div className="qr-container">
                    <QRCodeSVG value={window.location.href} size={200} />
                </div>
                <button className="btn-secondary" onClick={onClose}>Kapat</button>
            </div>
        </div>
    );
}
