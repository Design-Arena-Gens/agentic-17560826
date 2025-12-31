import dynamic from "next/dynamic";
import { Suspense } from "react";
import styles from "./page.module.css";

const SpiderScene = dynamic(() => import("../components/SpiderScene"), { ssr: false });

export default function Page() {
  return (
    <>
      <div className="content">
        <div className={styles.topRow}>
          <div className="badge">Night Swing • 4K • 120fps</div>
          <div className={styles.timestamp}>Neo Manhattan • 02:37 AM</div>
        </div>
        <div className="title-block">
          <h1>Spider-Man: Spectral Skyline Pursuit</h1>
          <p>
            Hyper-real cinematic sequence of Spider-Man launching into an aerial pursuit above a neon-drenched
            Manhattan nightscape. Dynamic dual-camera choreography, volumetric moonlight, motion blur, and
            ultra-fidelity suit shaders capture every pulse of momentum.
          </p>
          <div className="cta-row">
            <button className="cta-button">Watch Full Sequence</button>
            <button className="cta-button secondary">View Shot Breakdown</button>
          </div>
        </div>
        <div className={styles.bottomPanel}>
          <div className="stats">
            <div className="stat-item">
              <span>32</span>
              <span>Dynamic rigs</span>
            </div>
            <div className="stat-item">
              <span>12K</span>
              <span>Texture resolution</span>
            </div>
            <div className="stat-item">
              <span>6.1s</span>
              <span>Swing window</span>
            </div>
            <div className="stat-item">
              <span>120fps</span>
              <span>Cinematic render</span>
            </div>
          </div>
        </div>
      </div>
      <div className="canvas-container">
        <Suspense fallback={<div className={styles.loader}>Calibrating scene…</div>}>
          <SpiderScene />
        </Suspense>
      </div>
    </>
  );
}
