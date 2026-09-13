import { useNavigate } from 'react-router-dom';
import './PropertyCard.css'
import PropertyImageCarousel from './PropertyImageCarousel';
import useFavorites from '../hooks/useFavorites';
import PropTypes from 'prop-types';
function PropertyCard({property})
{
    const { isFavorite, toggleFavorite } = useFavorites();
    // L_Photos arrives as a JSON-encoded string in the RETS feed, but the MLS data
    // is dirty: some rows contain malformed JSON. Parse defensively inside try/catch
    // so a single bad row degrades to "no photos" instead of crashing the whole card.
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
            <h3>${Number(property.L_SystemPrice).toLocaleString('en-US', {maximumFractionDigits: 0})}</h3>
            <p>{property.L_City},{" "}{property.L_State}</p>
            <p>{property.L_Keyword2} Beds · {" "}
               {property.LM_Dec_3} Baths · {" "}
               {property.LM_Int2_3} Sqft</p>
            </div>
    </div>
    )

}
PropertyCard.propTypes = {
    property: PropTypes.shape({
        L_Photos: PropTypes.string,
        L_ListingID: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number
        ]).isRequired,
        L_Address: PropTypes.string,
        L_SystemPrice: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number
        ]),
        L_City: PropTypes.string,
        L_State: PropTypes.string,
        L_Keyword2: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number
        ]),
        LM_Dec_3: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number
        ]),
        LM_Int2_3: PropTypes.oneOfType([
            PropTypes.string,
            PropTypes.number
        ])
    }).isRequired
};
export default PropertyCard;