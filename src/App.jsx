import { useState,useEffect } from "react";
import Search from "./components/search";
import { Spinner } from "./components/spinner";
import { MovieCard } from "./components/MovieCard";
import { useDebounce } from "react-use";
import { getTrendingMovies, updateSearchCount } from "./appwrite";

const API_BASE_URL='https://api.themoviedb.org/3';

const API_KEY= 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI2MzhmNGZhYzc5ZjNiZjQyZDUxOTI0MWEwMWZmZjkwMyIsIm5iZiI6MTc0MjE0MjcwOS44MzIsInN1YiI6IjY3ZDZmY2Y1NTc3NjY1YWNlNWYxYWQyZCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.ujR8ik_u-KnOLBxKDxfrJKTdgWgbhetnK9rXHKoYrPU'

const API_OPTIONS={
  method:'GET',
  header:{
    accept:'application/json',
    Autherization:`Bearer ${API_KEY}`
  }
}


const App = () => {
const [searchTerm,setSearchTerm]=useState('');

const [errorMessage,setErrorMessage]=useState('');

const [movieList,setMovieList]=useState([]);

const [isLoading,setIsLoading]=useState(false);

const [debouncedSreachTerm,setDebouncedSreachTerm]=useState('');

const [trendingMovies,setTrendingMovies]=useState([]);

//debounce search term for reducing many request by waiting for user for 500 ms
useDebounce(()=>setDebouncedSreachTerm(searchTerm),500,
[searchTerm])

const fetchMovies =async (query='')=>{ 
  setIsLoading(true);
setErrorMessage('');

  try{
    
    const endpoint=query? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&api_key=638f4fac79f3bf42d519241a01fff903`:
    `${API_BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=638f4fac79f3bf42d519241a01fff903`
    ;
    const response=await fetch(endpoint,API_OPTIONS);

    if(!response.ok){
      throw new Error('Failed to fetch movies');
    }
    const data= await response.json();
    
    if(data.Response=='False'){
      setErrorMessage(data.Error||'Failed to fetch movies');
      setMovieList([]);
      return;
    }
    setMovieList(data.results||[]);
    
    if(query && data.results.length>0){
        await updateSearchCount(query,data.results[0]);
    }


  }
  catch(error){
    console.error(`Error fetching movies: ${error}`) ; 
    setErrorMessage('Error fetching movies .Please try again later.');
  }
  finally{
    setIsLoading(false);

  }
}

const loadTrendingMovies=async()=>{
  try{
    const movies=await getTrendingMovies();
    setTrendingMovies(movies);

  }
catch(error){
  console.errror(`Error fetching trending movies:${error}`);
}
}

useEffect(()=>{
  fetchMovies(debouncedSreachTerm);

},[debouncedSreachTerm]);

useEffect(()=>{
  loadTrendingMovies();

}),[];

  return (
    <main >
      <div className="pattern" />
      <div className=" absolute inset-0 bg-gradient-to-b from-white/50 to-transparent"  >
        <header>
          <img src="./hero.png" alt="Hero Banner"/>
          <h1>
            Find <span className="text-gradient"> Movies </span>You'll Enjoy Without Hassle  </h1>
            <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>

{trendingMovies.length>0 &&(
  <section className="trending">
    <h2>Trending Movies </h2>
    <ul>
      {trendingMovies.map((movie,index)=>(
        <li key={movie.$id}>
          <p> {index+1}</p>
          <img src={movie.poster_url} alt={movie.title} />

        </li>
      ))}
    </ul>
  </section>
)}

  <section className="all-movies" >
    <h2 >  All Movies</h2>
    {isLoading?(
      <Spinner/>
    ):errorMessage?(
      <p className="text-red-500">{errorMessage} </p>
    ):(
      <ul>
        {movieList.map((movie)=>(
         <MovieCard key={movie.id} movie={movie}/>
        )
        )}
      </ul>
    )

    }

  </section>

{/* <h1 className="text-white">
  {searchTerm}
</h1> */}

      </div>
    </main>
  );
};

export default App;
