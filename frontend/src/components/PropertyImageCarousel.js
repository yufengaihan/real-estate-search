import {useState} from "react";
import './PropertyImageCarousel.css'

function PropertyImageCarousel({photos,address})
{
    const[currentIndex,setCurrentIndex] = useState(0);
    if(!photos||photos.length===0)
    {
        return <p className="photo-placeholder">No photos available</p>;
    }
    function prev(e)
    {
      e.stopPropagation();
      setCurrentIndex((currentIndex-1+photos.length)%photos.length);
    }
    function next(e)
    {
        e.stopPropagation();
        setCurrentIndex((currentIndex+1)%photos.length);
    }
    return(
    <div className="carousel">
    <button className="carousel-btn prev" onClick={prev}>‹</button>
    <img className="carousel-img" src={photos[currentIndex]} alt={address} />
    <button className="carousel-btn next" onClick={next}>›</button>
    <div className="carousel-counter">{currentIndex + 1} / {photos.length}</div>
    </div>
    );
}

export default PropertyImageCarousel;