import './PropertyCard.css'
function PropertyCard({property})
{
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
    return(
    <div className = "property-card">
        {
            photos[0] ?
            (<img src = {photos[0]} alt = {property.L_Address}/>)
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