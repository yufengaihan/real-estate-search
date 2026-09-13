function PropertyMap({lat,lng})
{
    if(!lat||!lng)
    {
        return null;
    }
    const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
    const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${lat},${lng}&zoom=15&language=en`;
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&hl=en`;
    return(
        <div>
            <iframe
                title="Property location"
                src={embedUrl}
                width="100%"
                height="400"
                style={{ border: 0 }}
                loading="lazy"
                language = "en"
            />

             <a href = {directionsUrl} target = "_blank" rel = 'noopener noreferrer'>
                Get Direction
            </a>
        </div>

       
    )
}

export default PropertyMap;