import { useState, useEffect, useRef } from 'react';
import Search from './components/search'
import Spinner from './components/spinner';
import MovieCard from './components/MovieCard';
import { getTrendingMovies, updateSearchCount } from './appwrite';

const API_BASE_URL = 'https://api.tenrai.org/v1';

const API_OPTIONS = {
    method: 'GET',
    headers: {
        accept: 'application/json'
    }
};

const App = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [animeList, setAnimeList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);


    const [trendingMovies, setTrendingMovies] = useState([]);

    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(true);

    const observerTarget = useRef(null);
    const resultsRef = useRef(null);

    // Debounce: wait 700ms after the user stops typing, then reset to page 1
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm.trim());
            setPage(1);
        }, 700);

        return () => clearTimeout(timer); // Cancel previous timer if user keeps typing
    }, [searchTerm]);

    const fetchAnime = async (pageNum, query = '') => {
        setIsLoading(true);
        setErrorMessage('');

        try {
            const endpoint = query
                ? `${API_BASE_URL}/anime?q=${encodeURIComponent(query)}&page=${pageNum}`
                : `${API_BASE_URL}/top/anime?filter=bypopularity&page=${pageNum}`;


            //smooth scroll
            if (query && pageNum === 1) {
                resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }

            const response = await fetch(endpoint, API_OPTIONS);

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }

            const result = await response.json();
            const newAnimes = result.data || [];

            setAnimeList((prev) => {
                if (pageNum === 1) return newAnimes;
                const existingIds = new Set(prev.map((a) => a.mal_id));
                const uniqueNew = newAnimes.filter((a) => !existingIds.has(a.mal_id));
                return [...prev, ...uniqueNew];
            });

            setHasNextPage(result.pagination?.has_next_page ?? false);


            //updating db
            if (query && pageNum === 1 && newAnimes.length > 0) {
                await updateSearchCount(query, newAnimes[0]);
            }





        } catch (error) {
            console.error(`Error fetching animes: ${error}`);
            setErrorMessage('Error fetching anime. Please try again later');
        } finally {
            setIsLoading(false);
        }
    };


    const loadTrendingMovies = async () => {
        try{
            const movies = await getTrendingMovies();
            setTrendingMovies(movies);

        }catch(error){
            console.error(`Error fetching trending movies: ${error}`);
        }
    }

    useEffect(() => {
        loadTrendingMovies();
    }, [])

    // Fetch when `page` or `debouncedSearchTerm` changes
    useEffect(() => {
        fetchAnime(page, debouncedSearchTerm);
    }, [page, debouncedSearchTerm]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !isLoading && hasNextPage) {
                    setPage((prevPage) => prevPage + 1);
                }
            },
            { rootMargin: '300px' }
        );

        const currentTarget = observerTarget.current;
        if (currentTarget) {
            observer.observe(currentTarget);
        }

        return () => {
            if (currentTarget) observer.unobserve(currentTarget);
        };
    }, [isLoading, hasNextPage]);

    return (
        <main>
            <div className='pattern' />

            <div className='wrapper'>
                <header>
                    <img src='./hero.png' alt='Hero Banner' />
                    <h1>
                        Find <span className='text-gradient'>Anime</span> You'll Enjoy without the hassle
                    </h1>
                    <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                </header>

                    {/* if trendingMovies exists then render another section */}                {trendingMovies.length > 0 && (
                    <section className='trending'>
                        <h2>Trending Animes</h2>

                        <ul>
                            {trendingMovies.map((movie, index) => (
                                <li key={movie.$id}>
                                    <p>{index + 1}</p>
                                    <img src={movie.poster_url} alt={movie.title_english}/>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <section ref={resultsRef} className='all-movies scroll-mt-8'>
                    <h2>
                        {debouncedSearchTerm ? `Search Results for "${debouncedSearchTerm}"` : 'Popular Animes'}
                    </h2>

                    {errorMessage && animeList.length === 0 ? (
                        <p className='text-red-500'>{errorMessage}</p>
                    ) : (
                        <>
                            <ul>
                                {animeList.map((anime) => (
                                    <MovieCard key={anime.mal_id} anime={anime} />
                                ))}
                            </ul>

                            <div ref={observerTarget} className='py-8 flex justify-center'>
                                {isLoading && <Spinner />}
                            </div>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
};

export default App;