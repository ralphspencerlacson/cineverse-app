import { useCallback, useEffect } from "react";
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CineverseLoader } from "../../components/loading/PageSkeleton";
import RequestError from "../../components/loading/RequestError";
import VidPlayer from "../../components/vidPlayer/VidPlayer";
import { useAuth } from "../../context/AuthContext";
import { useFetchApi } from "../../hooks/useFetchApi";
import { getShowDetails } from "../../service/tmdb/requests";
import { getWatchlist, updateWatchlistItem } from "../../service/watchlist/watchlistStorage";
import { getStoredVideoProgressEntry, setStoredVideoProgress } from "../../service/videoProgress/videoProgressStorage";
import { splitSlug } from "../../utils/StringUtils";

const WatchPage = ({ type }) => {
  const { slug } = useParams();
  const [id] = splitSlug(slug);
  const [params] = useSearchParams();
  const { isAuthLoading, isLoggedIn } = useAuth();
  const { state, pathname, search } = useLocation();
  const navigate = useNavigate();
  const isSeries = type === "tv";
  const season = isSeries ? Number(params.get("season")) : null;
  const episode = isSeries ? Number(params.get("episode")) : null;
  const valid = /^\d+$/.test(id) && (!isSeries || (
    params.has("season") && Number.isSafeInteger(season) && season >= 0 &&
    Number.isSafeInteger(episode) && episode > 0
  ));
  const detailPath = pathname.replace(/\/watch\/?$/, "");
  const returnPath = isSeries && valid ? `${detailPath}?season=${season}&episode=${episode}` : detailPath;
  const append = isSeries ? `external_ids,season/${season}` : "external_ids";
  const { apiData: show, isLoading, hasError, retry } = useFetchApi(
    valid && isLoggedIn ? `${getShowDetails(type, id)}&append_to_response=${append}` : null,
    "tmdb"
  );

  const goBack = useCallback(() => {
    if (state?.fromApp) navigate(-1);
    else navigate(returnPath, { replace: true });
  }, [navigate, returnPath, state]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleEscape = (event) => {
      if (event.key === "Escape" && !event.repeat) goBack();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [goBack]);

  if (isAuthLoading || isLoading) return <CineverseLoader label="Loading player" />;
  if (!isLoggedIn || !valid) return <Navigate replace to={returnPath} />;
  if (hasError || !show) return <RequestError retry={retry} />;

  const episodes = show[`season/${season}`]?.episodes;
  const selected = episodes?.find((item) => item.episode_number === episode);
  if (isSeries && !selected) return <Navigate replace to={returnPath} />;

  const title = isSeries ? `${show.name || show.original_name} - S${season}E${episode}` : show.title;
  return (
    <Playback
      key={pathname + search}
      type={type}
      show={show}
      season={season}
      episode={episode}
      episodeCount={episodes?.length}
      runtime={isSeries ? selected.runtime : show.runtime}
      title={title}
      watchPath={pathname + search}
      providerKey={state?.providerKey}
      onBack={goBack}
    />
  );
};

const Playback = ({ type, show, season, episode, episodeCount, runtime, title, watchPath, providerKey, onBack }) => {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const tmdbID = show.id;
  const imdbID = show.external_ids?.imdb_id || show.imdb_id;
  const watchlistID = `${type}:${tmdbID}`;
  const isSeries = type === "tv";
  const hasNext = isSeries && (episode < episodeCount || season < show.number_of_seasons);
  const nextSeason = hasNext && episode >= episodeCount ? season + 1 : season;
  const nextEpisode = nextSeason !== season ? 1 : hasNext ? episode + 1 : episode;
  const nextEntry = nextSeason === season
    ? show[`season/${season}`]?.episodes?.find((item) => item.episode_number === nextEpisode)
    : show.seasons?.find((item) => item.season_number === nextSeason);
  const canAdvance = hasNext && nextEntry && nextEntry.episode_count !== 0 &&
    (!nextEntry.air_date || nextEntry.air_date <= new Date().toISOString().slice(0, 10));

  const previousSeason = episode === 1 && season > 1 ? season - 1 : season;
  const previousEpisode = previousSeason !== season
    ? show.seasons?.find((item) => item.season_number === previousSeason)?.episode_count
    : show[`season/${season}`]?.episodes?.find((item) => item.episode_number === episode - 1)?.episode_number;

  const playEpisode = (targetSeason, targetEpisode) => (activeProviderKey) => {
    navigate(`${pathname}?season=${targetSeason}&episode=${targetEpisode}`, {
      replace: true,
      state: { ...state, providerKey: activeProviderKey },
    });
  };

  const complete = useCallback(() => {
    const item = getWatchlist().find((entry) => entry.id === watchlistID);
    if (!item) return;

    const changes = { progressStatus: hasNext ? "Ongoing" : "Completed" };
    if (isSeries) {
      const savedSeason = Number(item.currentSeason || 0);
      if (savedSeason > nextSeason ||
          (savedSeason === nextSeason && Number(item.currentEpisode || 0) > nextEpisode)) return;
      changes.currentSeason = nextSeason;
      changes.currentEpisode = nextEpisode;
    }
    updateWatchlistItem(watchlistID, changes);
  }, [hasNext, isSeries, nextEpisode, nextSeason, watchlistID]);

  useEffect(() => {
    if (!isSeries) {
      const item = getWatchlist().find((entry) => entry.id === watchlistID);
      if (item && item.progressStatus !== "Ongoing") {
        updateWatchlistItem(watchlistID, { progressStatus: "Ongoing" });
      }
      return;
    }

    const keys = [tmdbID, imdbID].filter(Boolean).map((id) => `tv:${id}:s${season}:e${episode}`);
    const saved = getStoredVideoProgressEntry(keys);
    setStoredVideoProgress(keys, saved?.seconds || 1, {
      ...saved?.metadata, type, title, detailPath: watchPath, season, episode,
    });

    // Keep the existing fallback for providers that never report episode completion.
    if (hasNext && runtime > 0) {
      const timer = window.setTimeout(complete, Math.max(60, runtime * 60 * 0.92) * 1000);
      return () => window.clearTimeout(timer);
    }
  }, [complete, episode, hasNext, imdbID, isSeries, runtime, season, title, tmdbID, type, watchPath, watchlistID]);

  return (
    <VidPlayer
      type={type}
      tmdbID={tmdbID}
      imdbID={imdbID}
      season={season}
      episode={episode}
      title={title}
      runtimeMinutes={runtime}
      onComplete={complete}
      initialProviderKey={providerKey}
      onPreviousEpisode={isSeries && previousEpisode > 0 ? playEpisode(previousSeason, previousEpisode) : undefined}
      onNextEpisode={canAdvance ? playEpisode(nextSeason, nextEpisode) : undefined}
      onBack={onBack}
      progressMetadata={{ type, title, detailPath: watchPath, season, episode }}
    />
  );
};

export default WatchPage;
