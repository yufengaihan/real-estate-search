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
            <img src = {photos[0]} alt = {property.L_Address}/>
            <h3>${property.L_SystemPrice}</h3>
            <p>{property.L_City},{property.L_State}</p>
            <p>{property.L_Keyword2}</p>
            <p>{property.LM_Dec_3}</p>
            <p>{property.LM_Int2_3}</p>
    </div>
    )

}
export default PropertyCard;