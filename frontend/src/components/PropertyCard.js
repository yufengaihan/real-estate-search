import { useNavigate } from 'react-router-dom';
import './PropertyCard.css'
import PropertyImageCarousel from './PropertyImageCarousel';
import useFavorites from '../hooks/useFavorites';
function PropertyCard({property})
{
    const { isFavorite, toggleFavorite } = useFavorites();
    let photos = [];
    try
    {
        if(property.L_Photos)
        {
            photos = JSON.parse(property.L_Photos);
        }
    }
    catch(error)
    {
        photos = [];
    }
    const navigate = useNavigate();
    return(
    <div className = "property-card"
    onClick={()=>navigate(`/property/${property.L_ListingID}`)}>
        <button
            className="favorite-btn"
            onClick={(e)=>{ e.stopPropagation(); toggleFavorite(property.L_ListingID); }}>
            {isFavorite(property.L_ListingID) ? '♥' : '♡'}
        </button>
        {
            photos[0] ?
            (<PropertyImageCarousel photos = {photos} address = {property.L_Address}/>)
            :(<p className = "photo-placeholder"> No photos available</p>)
        }
            <div className = "content">
            <h3>${property.L_SystemPrice}</h3>
            <p>{property.L_City},{" "}{property.L_State}</p>
            <p>{property.L_Keyword2} Beds · {" "}
               {property.LM_Dec_3} Baths · {" "}
               {property.LM_Int2_3} Sqft</p>
            </div>
    </div>
    )

}
export default PropertyCard;