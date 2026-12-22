import { useEffect, useState } from "react";
import { FiArrowLeft, FiChevronDown, FiChevronUp, FiServer, FiSkipForward, FiSliders } from "react-icons/fi";

const PlayerOverlay = ({ title, onBack, onNextEpisode, providers, providerIndex, onProviderChange, loading, paused }) => {
  const [expanded, setExpanded] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const available = providers.length > 0;

  useEffect(() => {
    setExpanded(true);
  }, [paused, loading, available]);

  useEffect(() => {
    if (!expanded || hovered || focused || paused || loading || !available) return;
    const timeout = window.setTimeout(() => setExpanded(false), 3500);
    return () => window.clearTimeout(timeout);
  }, [expanded, hovered, focused, paused, loading, available]);

  return (
    <div
      className={`vid-player__overlay ${expanded ? "is-expanded" : ""}`}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible, select"))}
      onBlur={() => setFocused(false)}
    >
      <button
        type="button"
        className="vid-player__toggle"
        aria-label={expanded ? "Hide player controls" : "Show player controls"}
        aria-controls="player-controls"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <FiChevronUp /> : <><FiSliders /> Controls <FiChevronDown /></>}
      </button>
      <div id="player-controls" className="vid-player__controls" hidden={!expanded}>
        <button type="button" onClick={onBack} aria-label="Back from video player" title="Back">
          <FiArrowLeft />
        </button>
        <div className="vid-player__info">
          <span>{loading ? "Connecting" : !available ? "Unavailable" : paused ? "Paused" : "Now playing"}</span>
          <strong title={title}>{title || "Video player"}</strong>
        </div>
        {onNextEpisode && (
          <button
            type="button"
            className="vid-player__next"
            onClick={onNextEpisode}
            aria-label="Next episode"
            title="Next episode"
          >
            <FiSkipForward aria-hidden="true" />
            <span>Next episode</span>
          </button>
        )}
        {providers.length > 1 && (
          <label className="vid-player__provider" title="Playback server">
            <FiServer />
            <select
              aria-label="Playback server"
              value={providerIndex}
              onChange={onProviderChange}
            >
              {providers.map((provider, index) => (
                <option value={index} key={provider.key}>{provider.label}</option>
              ))}
            </select>
            <FiChevronDown />
          </label>
        )}
      </div>
    </div>
  );
};

export default PlayerOverlay;
