import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import RouteErrorBoundary from "./RouteErrorBoundary";
import { CineverseLoader } from "../loading/PageSkeleton";
import Layout from "../../Layout";

// Lazy-load your pages/components
const WatchPage = lazy(() => import("../../pages/watch/WatchPage"));
const HomePage = lazy(() => import("../../pages/homepage/HomePage"));
const MovieList = lazy(() => import("../../pages/movie/MovieList"));
const MoviePage = lazy(() => import("../../pages/movie/MoviePage"));
const SeriesList = lazy(() => import("../../pages/series/SeriesList"));
const SeriesPage = lazy(() => import("../../pages/series/SeriesPage"));
const WatchlistPage = lazy(() => import("../../pages/watchlist/WatchlistPage"));
const NotFound = lazy(() => import("../../pages/notfound/NotFound"));
const PlayerSourcesPage = lazy(() => import("../../pages/playerSources/PlayerSourcesPage"));

const watchPage = (type) => (
  <RouteErrorBoundary>
    <Suspense fallback={<CineverseLoader label="Loading player" />}>
      <WatchPage type={type} />
    </Suspense>
  </RouteErrorBoundary>
);

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/movie/:slug/watch" element={watchPage("movie")} />
        <Route path="/series/:slug/watch" element={watchPage("tv")} />
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/movies" element={<MovieList />} />
          <Route path="/movie/:slug" element={<MoviePage />} />
          <Route path="/series" element={<SeriesList />} />
          <Route path="/series/:slug" element={<SeriesPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/settings/player-sources" element={<PlayerSourcesPage />} />
          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default Router;
