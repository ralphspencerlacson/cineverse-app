import { useEffect, useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import Banner from "../../components/banner/Banner";
import ShowDetails from "../../components/showDetails/ShowDetails";
import Credits from "../../components/credits/Credits";
import Recommended from "../../components/recommended/Recommended";
import { DetailPageSkeleton } from "../../components/loading/PageSkeleton";
import RequestError from "../../components/loading/RequestError";
// Hooks
import { useFetchApi } from "../../hooks/useFetchApi";
import useDetailReveal from "../../hooks/useDetailReveal";
// Service
import { getShowDetails } from "../../service/tmdb/requests";
// Utils
import { splitSlug } from "../../utils/StringUtils";
// CSS
import "./MoviePage.css";
import "../DetailTransitions.css";

const MoviePage = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [id] = splitSlug(slug);
  const shouldAutoplay = searchParams.get("autoplay") === "1";

  const {
    isLoading,
    hasError,
    retry,
    apiData: movie,
  } = useFetchApi(getShowDetails("movie", id), "tmdb");

  const [recommended, hasRecommended] = useState(true);
  const detailRef = useDetailReveal(movie?.id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (shouldAutoplay) {
    return <Navigate replace to={"/movie/" + slug + "/watch"} />;
  }

  return (
    <div className="movie-page">
      {hasError ? (
        <RequestError retry={retry} />
      ) : isLoading || !movie ? (
        <DetailPageSkeleton />
      ) : (
        <div ref={detailRef} className="detail-page__content">
          <Banner
            imageUrl={movie?.backdrop_path}
            size="lg"
            showType="movie"
            tmdbID={id}
          />

          <ShowDetails
            showType="movie"
            tmdbID={id}
            showData={movie}
            showPlot={true}
            variant="detail"
          />

          <div style={{ backgroundColor: "rgba(255,255,255,3%)" }}>
            <Credits tmdbID={id} type="movie" limit={15} />
          </div>

          {recommended && (
            <Recommended
              tmdbID={id}
              type="movie"
              hasApiResult={hasRecommended}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default MoviePage;
