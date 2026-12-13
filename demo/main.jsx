import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import ParadataBuilder from '../src/index.js';
import logo from './assets/micropasts-logo.webp';
import heroImage from './assets/paradata-hero.webp';
import './site.css';

function Demo() {
    const [theme, setTheme] = useState('dark');

    return (
        <div className={`site ${theme === 'dark' ? 'dark' : 'light'}`}>
            <a className="skip-link" href="#editor">Skip to editor</a>
            <header className="site-header">
                <div className="header-inner">
                    <a className="brand" href="./"><img className="brand-logo" src={logo} alt="MicroPasts" /> Paradata Builder</a>
                    <nav className="header-nav" aria-label="Main navigation">
                        <a href="#editor">Editor</a>
                        <a href="./documentation/index.html">Documentation</a>
                        <a href="https://github.com/MicroPasts/3d-model-paradata-builder">GitHub</a>
                        <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                        </button>
                    </nav>
                </div>
            </header>

            <main className="shell">
                <section className="hero">
                    <p className="eyebrow">Part of the MicroPasts viewer ecosystem</p>
                    <h1>Give your 3D models <span>their story.</span></h1>
                    <p className="intro">Document how a 3D model was captured, processed and assessed. Create structured paradata for the GLB Model Viewer, right in your browser.</p>
                    <div className="actions">
                        <a className="button primary" href="#editor">Start building</a>
                        <a className="button" href="./documentation/index.html">Read the guide</a>
                        <a className="button" href="https://micropasts.github.io/glb-viewer/">Explore GLB Viewer</a>
                    </div>
                    <p className="install"><span>React 18+</span><code>npm install @micropasts/3d-model-paradata-builder</code></p>
                    <figure className="hero-figure">
                        <img src={heroImage} alt="Illustration of a scanned heritage vessel, its wireframe model and associated capture records" />
                        <figcaption>From capture to context: documenting the story behind a 3D model.</figcaption>
                    </figure>
                </section>

                <section id="editor" className="editor-section" aria-labelledby="editor-heading">
                    <div className="section-heading">
                        <div><p className="section-kicker">Live workspace</p><h2 id="editor-heading">Build a paradata record</h2></div>
                        <p>Edit below, preview the JSON and download your record. Your work is not saved automatically; download it before leaving or reloading.</p>
                    </div>
                    <ParadataBuilder theme={theme} />
                </section>

                <section className="features" aria-labelledby="features-heading">
                    <div className="section-heading"><div><p className="section-kicker">From capture to context</p><h2 id="features-heading">Made for documenting 3D heritage</h2></div></div>
                    <div className="card-grid">
                        <article className="feature-card"><span className="card-tag">Document</span><h3>Capture the process</h3><p>Record object details, acquisition settings, texture provenance, processing, assessment and derived assets.</p></article>
                        <article className="feature-card"><span className="card-tag">Export</span><h3>Take your data with you</h3><p>Preview and download cleaned JSON for the viewer, or export a flattened CSV for spreadsheets.</p></article>
                        <article className="feature-card"><span className="card-tag">Connect</span><h3>Show it alongside your model</h3><p>Pass the exported JSON to the GLB Model Viewer to present the record with your 3D object.</p><a href="./documentation/index.html#glb-viewer">See the integration guide →</a></article>
                    </div>
                </section>
            </main>
            <footer className="site-footer"><span>MicroPasts · 3D Model Paradata Builder</span><span><a href="./documentation/index.html">Documentation</a> · <a href="https://github.com/MicroPasts/3d-model-paradata-builder">GitHub</a></span></footer>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <Demo />
    </React.StrictMode>
);
