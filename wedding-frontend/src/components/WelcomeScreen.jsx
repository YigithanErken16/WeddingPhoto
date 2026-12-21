import { COUPLE_NAMES, SUBTITLE } from '../config';

export default function WelcomeScreen({ onClose }) {
    return (
        <div className="welcome-overlay">
            <div className="welcome-card">
                <div className="welcome-icon">💍</div>
                <h1 className="welcome-title">{COUPLE_NAMES}</h1>
                <p className="welcome-subtitle">{SUBTITLE}</p>
                <p className="welcome-text">
                    Bu özel günde çektiğiniz anıları bizimle paylaşın.
                    Fotoğraflarınızı yükleyin, diğer misafirlerin paylaştıklarını
                    görün ve en sevdiklerinizi beğenin!
                </p>
                <button className="btn-primary" onClick={onClose}>Anılara Katıl ✨</button>
            </div>
        </div>
    );
}
