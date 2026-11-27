const API_KEY = '62b86a4b';
const BASE_URL = 'https://www.omdbapi.com/';

export const searchMovies = async (query, page = 1) => {
  const response = await fetch(
    `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${page}`
  );
  const data = await response.json();

  if (data.Response === 'True') {
    return {
      movies: data.Search,
      totalResults: Number(data.totalResults) || 0,
    };
  }
  return { movies: [], totalResults: 0, error: data.Error };
};

export const getMovieDetails = async (imdbID) => {
  const response = await fetch(
    `${BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`
  );
  const data = await response.json();
  return data.Response === 'True' ? data : null;
};