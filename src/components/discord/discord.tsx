import { Pencil, ChevronRight, UserRound, Plus, Star, Shield, Sparkle, Gem, Leaf } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import GnomeWindow from '../generic_window/window';
import { useI18n } from '../../i18n/useI18n';
import './discord.css'

import dpfp from '../../assets/dpfp.jpg'

const BADGES = [Star, Shield, Sparkle, Gem, Leaf];

const PHRASE_FADE = 500;
const PHRASE_INTERVAL = 4500;

function ProfileShowcaseCard() {
    const { t } = useI18n();
    const phrases = t.discord.phrases;
    const [phraseIndex, setPhraseIndex] = useState(0);
    const [visible, setVisible] = useState(true);

    const nextPhrase = useCallback(() => {
        setVisible(false);
        setTimeout(() => {
            setPhraseIndex((i) => (i + 1) % phrases.length);
            setVisible(true);
        }, PHRASE_FADE);
    }, [phrases.length]);

    useEffect(() => {
        const interval = setInterval(nextPhrase, PHRASE_INTERVAL);
        return () => clearInterval(interval);
    }, [nextPhrase]);

    return (
        <div className="psc-card">
            <div className="psc-banner">
                <div className="psc-avatar-wrap">
                    <div className="psc-avatar" style={{ background: `url(${dpfp}) center/cover no-repeat` }} />
                    <span className="psc-status-dot" />
                </div>

                <button type="button" className="psc-bubble" onClick={nextPhrase} aria-label={t.discord.nextPhrase}>
                    <span className="psc-bubble-icon"><Plus size={13} strokeWidth={2.6} /></span>
                    <span className={`psc-bubble-text ${visible ? 'psc-bubble-text--visible' : ''}`}>
                        {phrases[phraseIndex]}
                    </span>
                </button>
            </div>

            <div className="psc-body">
                <p className="psc-name">Lord Augustus</p>
                <div className="psc-badge-row">
                    <span className="psc-tagline">.naydrus</span>
                    {BADGES.map((Icon, i) => (
                        <span key={i} className="psc-badge">
                            <Icon size={12} strokeWidth={2} />
                        </span>
                    ))}
                </div>

                <div className="psc-panel">
                    <p className="psc-panel-title">{t.discord.collection}</p>
                    <div className="psc-collection-row">
                        {Array.from({ length: 3 }, (_, i) => <span key={i} className="psc-collection-item" />)}
                    </div>
                </div>

                <div className="psc-list">
                    <button type="button" className="psc-list-item">
                        <span className="psc-list-icon"><Pencil size={15} strokeWidth={2} /></span>
                        <span className="psc-list-label">{t.discord.editProfile}</span>
                    </button>

                    <button type="button" className="psc-list-item">
                        <span className="psc-status-dot psc-status-dot--inline" />
                        <span className="psc-list-label">{t.discord.available}</span>
                        <ChevronRight size={16} className="psc-chevron" />
                    </button>

                    <button type="button" className="psc-list-item">
                        <span className="psc-list-icon"><UserRound size={15} strokeWidth={2} /></span>
                        <span className="psc-list-label">{t.discord.switchAccount}</span>
                        <ChevronRight size={16} className="psc-chevron" />
                    </button>
                </div>
            </div>
        </div>
    );
}

interface DiscordProps {
    onClose?: () => void;
}

function Discord({ onClose }: DiscordProps) {
    return (
        <GnomeWindow title="Discord" width={340} onClose={onClose}>
            <ProfileShowcaseCard />
        </GnomeWindow>
    );
}

export default Discord;
