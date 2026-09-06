import {useState,useEffect} from 'react';
import './PropertyImageGallery.css';

function PropertyImageGallery({photos,address})
{
    const [currentIndex,setCurrentIndex] = useState(0);
    const [isOpen,setIsOpen] = useState(false);

    useEffect(()=>{
        if(!isOpen)
        {
            return;
        }
        function handleKey(e)
        {
            if(e.key==='Escape')
            {
                setIsOpen(false);
            }
            else if (e.key === 'ArrowRight') {
            setCurrentIndex((currentIndex + 1) % photos.length);
            } else if (e.key === 'ArrowLeft') {
            setCurrentIndex((currentIndex - 1 + photos.length) % photos.length);
        }
        }

        window.addEventListener('keydown',handleKey);
        return () => window.removeEventListener('keydown', handleKey);

    },[isOpen, currentIndex, photos.length]);

    if (!photos || photos.length === 0) {
        return <p>No photos available</p>;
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
        <div className = 'gallery'>
            <img className="gallery-main" src = {photos[currentIndex]} alt = {address} onClick={()=>setIsOpen(true)}/>
            <div className = 'thumbNail'>
                {
                    photos.map((photo,index)=>
                    (
                        <img key={index}
                        src = {photo}
                        alt={address}
                        className={index===currentIndex?'thumb active' : 'thumb'}
                        onClick={()=>setCurrentIndex(index)}/>
                    ))
                }
            </div>
            {isOpen&&(<div className='lightbox' onClick={()=>setIsOpen(false)}>
                <button className = 'lightbox-btn' onClick = {prev}>{'<'}</button>
                <img
                    className="lightbox-img"
                    src={photos[currentIndex]}
                    alt={address}
                    onClick={(e) => e.stopPropagation()}
                />
                <button className = 'lightbox-btn' onClick = {next}>{'>'}</button>
            </div>)
            }
        </div>
    )
}
export default PropertyImageGallery;
