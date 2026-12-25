import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Transparent/dark 1x1 SVG poster prevents Android WebView from rendering a giant gray play icon over paused videos
const DARK_VIDEO_POSTER =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23080808'/%3E%3C/svg%3E";

interface ProjectBandProps {
    id: string;
    title: string;
    tag: string;
    subtitle: string;
    videoSrc: string;
    className: string;
}

const ProjectBand: React.FC<ProjectBandProps> = ({ id, title, tag, subtitle, videoSrc, className }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const navigate = useNavigate();

    const handleMouseEnter = () => {
        if (videoRef.current) {
            videoRef.current.play()
                .then(() => setIsPlaying(true))
                .catch((error) => {
                    console.error("Failed to play video:", error);
                });
        }
    };

    const handleMouseLeave = () => {
        if (videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
        }
    };

    const handleClick = () => {
        navigate(`/${id}`);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(`/${id}`);
        }
    };

    return (
        <section
            className={`project-band ${className} ${isPlaying ? 'is-playing' : ''}`}
            role="button"
            tabIndex={0}
            aria-label={`Open ${title} project: ${subtitle}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
        >
            <video
                ref={videoRef}
                className="project-media"
                src={videoSrc}
                poster={DARK_VIDEO_POSTER}
                muted
                loop
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                preload="none"
                aria-hidden="true"
            />
            <div className="project-content">
                <p className="productions-tag">{tag}</p>
                <h2 className="project-title reg-error" data-text={title}>{title}</h2>
                <p className="project-subtitle">{subtitle}</p>
                <span className="project-cta" aria-hidden="true">EXPLORE CASE STUDY →</span>
            </div>
        </section>
    );
};

const PortfolioGrid: React.FC = () => {
    return (
        <div className="portfolio-grid">
            <ProjectBand 
                id="wheelspin"
                title="WHEELSPIN"
                tag="PROJECT 01"
                subtitle="Aggressive Motion Architecture"
                videoSrc="https://assets.mixkit.co/videos/preview/mixkit-abstract-dark-and-dynamic-texture-2357-large.mp4"
                className="project-band--wheelspin"
            />
            <ProjectBand 
                id="card"
                title="CARDS"
                tag="PROJECT 02"
                subtitle="Digital Collectible Fragments"
                videoSrc="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-abstract-forms-9118-large.mp4"
                className="project-band--card"
            />
            <ProjectBand 
                id="jackpot"
                title="JACKPOT"
                tag="FEATURED_03"
                subtitle="High-Impact Visual Destruction"
                videoSrc="https://assets.mixkit.co/videos/preview/mixkit-tunnel-of-white-triangular-frames-32607-large.mp4"
                className="project-band--jackpot"
            />
        </div>
    );
};

export default PortfolioGrid;
