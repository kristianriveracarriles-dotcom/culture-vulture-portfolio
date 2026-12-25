import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        if (!menuOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [menuOpen]);

    return (
        <>
            <nav className="nav">
                <div className="nav__brand">
                    <Link to="/" className="nav__logo-link" onClick={() => setMenuOpen(false)}>
                        <div className="nav__logo reg-error" data-text="CULTURE VULTURE">CULTURE VULTURE</div>
                    </Link>
                    <div className="productions-tag">PRODUCTIONS</div>
                </div>
                <button
                    type="button"
                    className="nav__menu"
                    onClick={() => setMenuOpen(true)}
                    aria-expanded={menuOpen}
                    aria-label="Open navigation menu"
                >
                    MENU
                </button>
            </nav>

            {menuOpen && (
                <div className="overlay-menu" role="dialog" aria-modal="true" aria-label="Site navigation">
                    <button
                        type="button"
                        className="close-menu"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Close navigation menu"
                    >
                        [CLOSE]
                    </button>
                    <Link to="/" className="menu-item" onClick={() => setMenuOpen(false)}>HOME</Link>
                    <Link to="/wheelspin" className="menu-item" onClick={() => setMenuOpen(false)}>WHEELSPIN</Link>
                    <Link to="/card" className="menu-item" onClick={() => setMenuOpen(false)}>CARDS</Link>
                    <Link to="/jackpot" className="menu-item" onClick={() => setMenuOpen(false)}>JACKPOT</Link>
                </div>
            )}
        </>
    );
};

export default Navbar;
