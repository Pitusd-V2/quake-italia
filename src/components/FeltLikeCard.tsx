import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { MAG_LEVELS, magLevel, type Level } from '../lib/describe';
import { feltLike, type FeltLike } from '../lib/feltLike';
import { distanceKm, formatKm } from '../lib/geo';
import { gradoHsit, livelloGrado, nomeGrado, sentitaDa, type HsitComune } from '../lib/hsit';
import type { Place, Quake } from '../lib/types';
import { SpeakButton } from './Actions';

/** Un lampadario che oscilla di più o di meno: si capisce prima di leggere. Fermo se la scossa non si è sentita. */
function Lamp({ swingDeg }: { swingDeg: number }) {
  return (
    <svg
      className={`felt-lamp${swingDeg > 0 ? ' felt-lamp--swing' : ''}`}
      style={{ '--swing': `${swingDeg}deg` } as CSSProperties}
      viewBox="0 0 64 72"
      width="64"
      height="72"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="22" y="2" width="20" height="4" rx="2" className="felt-lamp__ceiling" />
      <g className="felt-lamp__arm">
        <line x1="32" y1="6" x2="32" y2="40" className="felt-lamp__cord" />
        <path d="M18 52 Q32 34 46 52 Z" className="felt-lamp__shade" />
        <circle cx="32" cy="55" r="4" className="felt-lamp__bulb" />
      </g>
    </svg>
  );
}

/** Dal grado della stima a casa al nome delle scosse: gli stessi nomi, così il confronto si legge in un attimo. */
const DEGREE_LEVEL: Record<FeltLike['degree'], Level> = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4 };
const lvlStyle = (l: Level) => ({ '--lvl': `var(--lvl${l})` }) as CSSProperties;

/**
 * Vicino all'epicentro e a casa tua, uno sotto l'altro: il nome della scossa dice com'è vicino all'epicentro, e chi
 * abita a 10 km può averla sentita molto meno (o di più, se l'epicentro è sotto casa). Solo se casa è un po' lontana.
 */
function NearVsHome({ quake, place, f, hsit }: { quake: Quake; place: Place; f: FeltLike; hsit?: HsitComune | null }) {
  const km = distanceKm(place, quake);
  const confronto = km >= COMPARE_FROM_KM;
  if (!confronto && !hsit) return null;
  const near = magLevel(quake.mag, quake.depthKm, quake);
  const here = DEGREE_LEVEL[f.degree];
  return (
    <ul className="legend near-home" aria-label="Vicino all’epicentro e qui">
      {confronto && (
        <>
          <li style={lvlStyle(near.level)}>
            <span className="legend__dot" aria-hidden="true" />
            <span>
              Vicino all’epicentro: <span className="strong">{near.name}</span>
              <span className="muted"> · grado {near.mcs}</span>
            </span>
          </li>
          <li style={lvlStyle(here)}>
            <span className="legend__dot" aria-hidden="true" />
            <span>
              A {place.name}, {formatKm(km)}: <span className="strong">{here === 0 ? 'non sentita, o quasi' : MAG_LEVELS[here].name}</span>
              <span className="muted"> · grado {f.roman} (stima)</span>
            </span>
          </li>
        </>
      )}
      {hsit && (
        <li style={lvlStyle(livelloGrado(hsit.grado))}>
          <span className="legend__dot" aria-hidden="true" />
          <span>
            Chi ha risposto da {hsit.nome}: <span className="strong">{nomeGrado(hsit.grado)}</span>
            <span className="muted">
              {' '}
              · grado {gradoHsit(hsit.grado)} · {sentitaDa(hsit)}
            </span>
          </span>
        </li>
      )}
    </ul>
  );
}

/** Da questa distanza (km) l'epicentro e casa tua sono due posti diversi: sotto, il confronto non serve. */
const COMPARE_FROM_KM = 5;

/**
 * `hsit`: il comune di casa nei questionari dell'INGV, solo se ha almeno 3 risposte (vedi HsitAnswers): accanto alla
 * stima, com'è andata davvero secondo chi ha risposto.
 */
export function FeltLikeCard({ quake, place, hsit }: { quake: Quake; place: Place; hsit?: HsitComune | null }) {
  const f = feltLike(quake, place);
  return (
    <section className="card felt-like" aria-labelledby={`felt-like-${quake.id}`}>
      <Lamp swingDeg={f.swingDeg} />
      <div className="stack-sm">
        <p className="eyebrow">Così si è sentita a {place.name}</p>
        <h2 id={`felt-like-${quake.id}`} className="felt-like__title">
          {f.title}
        </h2>
        <p>{f.text}</p>
        <NearVsHome quake={quake} place={place} f={f} hsit={hsit} />
        {f.degree >= 6 && (
          <p>
            <Link to="/danni-casa">Se vedi crepe o danni: cosa fare</Link>
          </p>
        )}
        <p className="small muted">
          Stima per il centro del comune: circa grado {f.roman} della scala Mercalli. Ai piani alti, su terreni morbidi o
          in case vecchie si sente di più. <Link to="/capire/magnitudo-e-intensita">Magnitudo e intensità</Link>
        </p>
        <div>
          <SpeakButton text={`Così si è sentita a ${place.name}: ${f.title}. ${f.text}`} />
        </div>
      </div>
    </section>
  );
}
