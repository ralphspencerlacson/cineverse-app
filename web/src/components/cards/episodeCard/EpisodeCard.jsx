import { useNavigate } from "react-router-dom";
import { FaCheck } from "react-icons/fa6";
import NoImagePlaceholder from "../../../assets/png/no_image_placeholder.png";
import { getWatchlist } from "../../../service/watchlist/watchlistStorage";
import { convertToSlug } from "../../../utils/StringUtils";
import { useAuth } from "../../../context/AuthContext";
import "./EpisodeCard.css";

const TMDB_ASSET_BASEURL = import.meta.env.VITE_TMDB_ASSET_BASEURL;

const EpisodeCard = ({
  episode,
  defaultImage,
  tmdbID,
  season,
  showTitle,
}) => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const watchlistItem = getWatchlist().find(
    (item) => item.id === `tv:${tmdbID}` || item.tmdbID === Number(tmdbID)
  );
  const currentSeason = Number(watchlistItem?.currentSeason || 0);
  const currentEpisode = Number(watchlistItem?.currentEpisode || 0);
  const isWatched =
    watchlistItem?.progressStatus === "Completed" ||
    currentSeason > Number(season) ||
    (currentSeason === Number(season) &&
      currentEpisode > Number(episode.episode_number));

  const openEpisodePlayer = () => {
    if (!isLoggedIn) return;
    const params = new URLSearchParams({ season, episode: episode.episode_number });
    navigate(`/series/${tmdbID}-${encodeURIComponent(convertToSlug(showTitle))}/watch?${params}`, {
      state: { fromApp: true },
    });
  };

  const getCoverUrl = () => {
    const episodeCover =
      episode.still_path !== "" ? episode.still_path : defaultImage;
    return episodeCover === null
      ? NoImagePlaceholder
      : TMDB_ASSET_BASEURL + episodeCover;
  };

  return (
    <div
      key={episode.episode_number}
      className={`episode-card ${isWatched ? "watched" : ""}`}
      role="button"
      tabIndex={0}
      onClick={openEpisodePlayer}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openEpisodePlayer();
        }
      }}
      style={{
        backgroundImage: `url(${getCoverUrl()})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
      }}
    >
      <div className="overlay">
        {isWatched && (
          <span className="watched-checkmark">
            <FaCheck aria-hidden="true" />
          </span>
        )}
        <h4 className="number">{episode.episode_number}</h4>
        <p className="title">{episode.name}</p>
        <p className="overview">{episode.overview}</p>
      </div>
    </div>
  );
};

export default EpisodeCard;
