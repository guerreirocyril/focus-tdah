import { getLocalStats } from '../lib/analytics.js';

function rate(completed, started) {
  if (!started) return '—';
  return `${Math.round((completed / started) * 100)} %`;
}

function Row({ label, started, completed }) {
  return (
    <div className="stats-row">
      <span className="stats-period">{label}</span>
      <span className="stats-cell">{started}</span>
      <span className="stats-cell">{completed}</span>
      <span className="stats-cell stats-rate">{rate(completed, started)}</span>
    </div>
  );
}

export function StatsPanel({ onClose }) {
  const s = getLocalStats();

  return (
    <div className="stats-overlay" onClick={onClose}>
      <div className="stats-panel" onClick={e => e.stopPropagation()}>
        <div className="stats-header">
          <span className="stats-title">Statistiques</span>
          <button className="stats-close" onClick={onClose} aria-label="Fermer">✕</button>
        </div>

        {/* Local usage table */}
        <div className="stats-section">
          <p className="stats-section-label">Utilisation de l'app (cet appareil)</p>
          <div className="stats-table">
            <div className="stats-row stats-thead">
              <span className="stats-period"></span>
              <span className="stats-cell">Démarrées</span>
              <span className="stats-cell">Terminées</span>
              <span className="stats-cell">Taux</span>
            </div>
            <Row label="Aujourd'hui"   {...s.day}   />
            <Row label="Cette semaine" {...s.week}  />
            <Row label="Ce mois"       {...s.month} />
            <Row label="Total"         {...s.total} />
          </div>
          <p className="stats-hint">
            Le <strong>taux de complétion</strong> te dit si les gens qui utilisent l'app vont jusqu'au bout (conversion).
          </p>
        </div>

        {/* GA4 section */}
        <div className="stats-section stats-ga">
          <p className="stats-section-label">Visiteurs du site (Google Analytics)</p>
          <p className="stats-hint">
            Pour voir combien de personnes visitent ton site par jour/semaine/mois, active Google Analytics 4 :
          </p>
          <ol className="stats-steps">
            <li>Va sur <strong>analytics.google.com</strong> et crée une propriété GA4</li>
            <li>Copie le <strong>Measurement ID</strong> (format <code>G-XXXXXXXXXX</code>)</li>
            <li>Dans <code>index.html</code>, remplace les deux occurrences de <code>G-XXXXXXXXXX</code> par ton ID</li>
            <li>Redéploie l'app — les visiteurs apparaissent dans GA4 en temps réel</li>
          </ol>
          <p className="stats-hint stats-hint-tip">
            Dans GA4 : <strong>Rapports → Acquisition → Présentation</strong> = visibilité.<br/>
            <strong>Événements → focus_session_started</strong> = conversion.
          </p>
          <div className="stats-diagnostic">
            <strong>Visibilité vs Conversion ?</strong>
            <ul>
              <li>Peu de visiteurs + peu de sessions → <em>problème de visibilité</em></li>
              <li>Beaucoup de visiteurs + peu de sessions → <em>problème de conversion</em></li>
              <li>Beaucoup de visiteurs + beaucoup de sessions mais peu terminées → <em>problème d'engagement</em></li>
            </ul>
          </div>
        </div>

        {/* Social media section */}
        <div className="stats-section">
          <p className="stats-section-label">Réseaux sociaux</p>
          <p className="stats-hint">
            Chaque plateforme a son propre outil intégré :
          </p>
          <ul className="stats-socials">
            <li><strong>Instagram</strong> — Tableau de bord Professionnel → Insights</li>
            <li><strong>LinkedIn</strong> — Analytics sur chaque post (icône graphique)</li>
            <li><strong>TikTok</strong> — Compte Pro → Analyse</li>
            <li><strong>Facebook</strong> — Page → Statistiques</li>
          </ul>
          <p className="stats-hint">
            Compare tes impressions (visibilité) avec les clics vers ton site (conversion).
          </p>
        </div>
      </div>
    </div>
  );
}
