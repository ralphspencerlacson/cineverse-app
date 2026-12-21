import { Suspense, lazy } from "react";
import { getSeriesSeasons } from "../../../service/tmdb/requests";
import { CineverseLoader } from "../../loading/PageSkeleton";
// Hooks
import { useFetchApi } from "../../../hooks/useFetchApi";
import "./EpisodeList.css";
import RequestError from "../../loading/RequestError";

const EpisodeCard = lazy(() => import("../../cards/episodeCard/EpisodeCard"));

const EpisodeList = ({
  containerID,
  tmdbID,
  season,
  showTitle,
  embedded = false,
}) => {
  const {
    isLoading,
    hasError,
    retry,
    apiData: seasonDetails,
  } = useFetchApi(getSeriesSeasons(tmdbID, season), "tmdb");

  if (hasError) return <RequestError retry={retry} />;
  if (isLoading) return <CineverseLoader label="Loading episodes" />;

  return (
    <>
      <Suspense fallback={<CineverseLoader label="Loading episodes" />}>
        <div
          key={containerID}
          className={embedded ? "episode-list episode-list--embedded" : "episode-list"}
          data-season={season}
        >
          {embedded && (
            <div className="episode-list__season-marker">
              <span>Season</span>
              <strong>{season}</strong>
            </div>
          )}
          {seasonDetails?.episodes?.map((episode) => (
            <div
              key={episode?.episode_number}
              id={`season-${season}-episode-${episode?.episode_number}`}
              className="episode-list__item"
            >
              <EpisodeCard
                episode={episode}
                defaultImage={seasonDetails?.poster_path}
                tmdbID={tmdbID}
                season={season}
                showTitle={showTitle}
              />
            </div>
          ))}
        </div>
      </Suspense>
    </>
  );
};

export default EpisodeList;
