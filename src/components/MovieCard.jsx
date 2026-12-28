import React from 'react'

const MovieCard= ({ anime:{title_english,score,images,year,studios} }) => {
    return (
        <div className="movie-card">
            <img 
            src={images ? 
                images.jpg.large_image_url : '/no-movie.png'}
            alt={title_english}
            />

            <div className='mt-4'>
                <h3>{title_english}</h3>
                
                
                <div className='content'>
                    <div className='rating'>
                        <img src='star.svg' alt='Star Icon' />
                        <p>{score ? score.toFixed(1) : 'N/A'}</p>    
                    </div>

                    <span>•</span>
                    <p className='lang'>{studios?.[0]?.name || 'N/A'}</p>

                    <span>•</span>
                    <p className='year'>
                        {year ? year:'N/A'}
                    </p>


                </div>

            </div>

            
            
        </div>
    )
}

export default MovieCard