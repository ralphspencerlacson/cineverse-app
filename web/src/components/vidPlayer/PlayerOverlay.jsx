import { useEffect, useState } from "react";
import { FiArrowLeft, FiChevronDown, FiChevronUp, FiServer, FiSkipBack, FiSkipForward } from "react-icons/fi";

const PlayerOverlay = ({ title, onBack, onPreviousEpisode, onNextEpisode, providers, providerIndex, onProviderChange, loading, paused }) => {
  const [expanded, setExpanded] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const available = providers.length > 0;

  useEffect(() => {
    if (!expanded || hovered || focused || !available) return;
    const timeout = window.setTimeout(() => setExpanded(false), 2500);
    return () => window.clearTimeout(timeout);
  }, [expanded, hovered, focused, available]);

  return (
    <div
      className="vid-player__overlay"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setExpanded(true);
          setHovered(true);
        }
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible, select"))}
      onBlur={() => setFocused(false)}
    >
      <button
        type="button"
        className="vid-player__reveal"
        aria-label="Show player controls"
        aria-controls="player-controls"
        aria-expanded={expanded}
        onFocus={() => setExpanded(true)}
        onClick={() => setExpanded(true)}
      />
      <div
        id="player-controls"
        className="vid-player__controls"
        hidden={!expanded}
      >
        <button type="button" onClick={onBack} aria-label="Back from video player" title="Back">
          <FiArrowLeft />
        </button>
        <div className="vid-player__info">
          <span>{loading ? "Connecting" : !available ? "Unavailable" : paused ? "Paused" : "Now playing"}</span>
          <strong title={title}>{title || "Video player"}</strong>
        </div>
        {onPreviousEpisode && (
          <button
            type="button"
            className="vid-player__previous"
            onClick={onPreviousEpisode}
            aria-label="Previous episode"
            title="Previous episode"
          >
            <FiSkipBack aria-hidden="true" />
            <span>Previous</span>
          </button>
        )}
        {onNextEpisode && (
          <button
            type="button"
            className="vid-player__next"
            onClick={onNextEpisode}
            aria-label="Next episode"
            title="Next episode"
          >
            <FiSkipForward aria-hidden="true" />
            <span>Next</span>
          </button>
        )}
        {providers.length > 1 && (
          <label className="vid-player__provider" title="Playback server">
            <FiServer />
            <select
              aria-label="Playback server"
              value={providerIndex}
              onChange={(event) => {
                onProviderChange(event);
                setFocused(event.target.matches(":focus-visible"));
              }}
            >
              {providers.map((provider, index) => (
                <option value={index} key={provider.key}>{provider.label}</option>
              ))}
            </select>
            <FiChevronDown />
          </label>
        )}
        <button
          type="button"
          aria-label="Hide player controls"
          onClick={() => {
            setHovered(false);
            setFocused(false);
            setExpanded(false);
          }}
        >
          <FiChevronUp />
        </button>
      </div>
    </div>
  );
};

export default PlayerOverlay;
