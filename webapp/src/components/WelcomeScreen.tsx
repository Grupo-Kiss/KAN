import type { BotDifficulty } from '../logic/bot';

export type PlayMode = 'local' | 'bot';

interface WelcomeScreenProps {
  selectedMode: PlayMode | null;
  difficulty: BotDifficulty;
  onSelectMode: (mode: PlayMode) => void;
  onSelectDifficulty: (difficulty: BotDifficulty) => void;
  onStart: () => void;
}

export function WelcomeScreen({
  selectedMode,
  difficulty,
  onSelectMode,
  onSelectDifficulty,
  onStart,
}: WelcomeScreenProps) {
  const canStart = selectedMode === 'local' || selectedMode === 'bot';

  return (
    <div className="welcome">
      <div className="welcome-glow" />
      <header className="welcome-hero">
        <img src={`${import.meta.env.BASE_URL}Kan_logo.png`} alt="Logo de KAN" className="welcome-logo" />
        <p className="welcome-lead">
          Un duelo de hexagonos, colores y paciencia.
        </p>
      </header>

      <div className="welcome-grid">
        <section className="welcome-card story-card">
          <h2>La historia</h2>
          <p>
            Ogodei desafiaba a los jugadores mas sabios. En 1228 ofrecio caballos, oro
            y tierras a quien lo venciera. Derroto a 916 rivales hasta que Qudak gano
            la partida. Ogodei lo tomo prisionero para seguir jugando y, veinte anos
            despues, lo libero.
          </p>
          <p>
            Qudak, a pesar de gozar de su libertad eligió quedarse a su lado hasta el
            dia de su muerte.
          </p>
          <p>
            Este juego permaneció oculto y solo se jugaba en ambitos de la elite mongol,
            hasta que el historiador Degeneris lo descubrió en 1783 dedicando su vida
            al estudio del juego y su historia.
          </p>
        </section>

        <section className="welcome-card rules-card">
          <h2>Resumen de reglas</h2>
          <ul>
            <li>37 casillas y 11 fichas por jugador. Blancas abren con Qudak.</li>
            <li>En tu turno: coloca, mueve o quita una ficha. Podés rotarla.</li>
            <li>Si dos fichas se tocan, los colores deben coincidir.</li>
            <li>No se puede ubicar una ficha que toque dos fichas rivales.</li>
            <li>Si una ficha es atacada por 2 lados, va al flop y puede volver a ubicarse.</li>
            <li>Gana quien se queda sin fichas, arma la flor o elimina la Qudak rival.</li>
            <li>No se puede mover la misma ficha dos turnos seguidos.</li>
          </ul>
        </section>

        <section className="welcome-card play-card">
          <h2>Elegi como jugar</h2>
          <div className="mode-grid">
            <button
              type="button"
              className={selectedMode === 'local' ? 'mode-btn selected' : 'mode-btn'}
              onClick={() => onSelectMode('local')}
            >
              <strong>Dos jugadores</strong>
              <span>Partida local en el mismo dispositivo.</span>
            </button>
            <button
              type="button"
              className={selectedMode === 'bot' ? 'mode-btn selected' : 'mode-btn'}
              onClick={() => onSelectMode('bot')}
            >
              <strong>Contra el Bot</strong>
              <span>Jugas con blancas. El Bot mueve las negras.</span>
            </button>
          </div>

          <div className={selectedMode === 'bot' ? 'difficulty' : 'difficulty hidden'}>
            <p>Nivel del Bot</p>
            <div className="difficulty-grid">
              <button
                type="button"
                className={difficulty === 'easy' ? 'mode-btn selected' : 'mode-btn'}
                onClick={() => onSelectDifficulty('easy')}
                disabled={selectedMode !== 'bot'}
              >
                <strong>Fácil</strong>
                <span>Juega mas suelto y deja huecos.</span>
              </button>
              <button
                type="button"
                className={difficulty === 'hard' ? 'mode-btn selected' : 'mode-btn'}
                onClick={() => onSelectDifficulty('hard')}
                disabled={selectedMode !== 'bot'}
              >
                <strong>Difícil</strong>
                <span>Busca capturas y cuida su Qudak.</span>
              </button>
            </div>
          </div>

          <button type="button" className="start-btn" onClick={onStart} disabled={!canStart}>
            Comenzar partida
          </button>
        </section>
      </div>
    </div>
  );
}
