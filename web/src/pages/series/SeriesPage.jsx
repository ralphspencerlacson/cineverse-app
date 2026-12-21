import { useEffect, useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import Banner from "../../components/banner/Banner";
import ShowDetails from "../../components/showDetails/ShowDetails";
import SeasonList from "../../components/series/seasons/SeasonList";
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
import "./SeriesPage.css";
import "../DetailTransitions.css";

const SeriesPage = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [id] = splitSlug(slug);
  const selectedSeason = Number(searchParams.get("season"));
  const continueEpisode = Number(searchParams.get("episode"));
  const shouldAutoplay = searchParams.get("autoplay") === "1";

  const {
    isLoading,
    hasError,
    retry,
    apiData: show,
  } = useFetchApi(getShowDetails("tv", id), "tmdb");

  const [recommended, hasRecommended] = useState(true);
  const detailRef = useDetailReveal(show?.id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (shouldAutoplay && selectedSeason > 0 && continueEpisode > 0) {
    return <Navigate replace to={"/series/" + slug + "/watch?season=" + selectedSeason + "&episode=" + continueEpisode} />;
  }

  return (
    <div className="series-page">
      {hasError ? (
        <RequestError retry={retry} />
      ) : isLoading || !show ? (
        <DetailPageSkeleton />
      ) : (
        <div ref={detailRef} className="detail-page__content">
          <Banner
            imageUrl={show?.backdrop_path}
            size="lg"
            showType="tv"
            tmdbID={id}
          />

          <ShowDetails
            showType="tv"
            tmdbID={id}
            showData={show}
            showPlot={true}
            showProducers={true}
            variant="detail"
          />

          <section className="series-page__episodes-heading" aria-labelledby="series-episodes-title">
            <p>Season Guide</p>
            <h2 id="series-episodes-title">Episodes</h2>
          </section>

          <SeasonList
            tmdbID={id}
            seasons={show?.seasons}
            showTitle={show?.name || show?.original_name}
            initialSeason={selectedSeason}
            initialEpisode={continueEpisode}
          />

          <div style={{ backgroundColor: "rgba(255,255,255,3%)" }}>
            <Credits tmdbID={id} />
          </div>

          {recommended && (
            <Recommended
              tmbdID={id}
              type={"tv"}
              hasApiResult={hasRecommended}
            />
          )}

          {/* <Comments tmbdID={id} /> */}
        </div>
      )}
    </div>
  );
};

export default SeriesPage;
