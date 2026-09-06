import { useParams,Link } from 'react-router-dom';
import {fetchPropertyById,fetchOpenhouse} from '../api/client';
import { useState,useEffect } from 'react';
import './PropertyDetailPage.css';
import PropertyImageGallery from '../components/PropertyImageGallery';
import PropertyMap from '../components/PropertyMap';


    function PropertyDetailPage() {
    const [property,setProperty] = useState();
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState();
    const[open,setOpen] = useState([]);
    const { id } = useParams();
    useEffect(()=>
    {
    async function loadProperty()
    {
        // 主数据:房源本身。失败 -> 整页错误(没有它页面没意义)
        try
        {
            const data = await fetchPropertyById(id);
            setProperty(data);
        }
        catch(err)
        {
            setError(err.message);
            setLoading(false);
            return;
        }

        // 次要数据:开放看房。失败不影响房源主体,只当没有看房
        try
        {
            const result = await fetchOpenhouse(id);
            setOpen(result);
        }
        catch(err)
        {
            console.error('Failed to load open houses:', err);
            setOpen([]);
        }
        finally
        {
            setLoading(false);
        }
    }
    loadProperty();},[id]
    );

    if(loading)
    {
        return <p>Loading...</p>;
    }
    if(error)
    {
        return (
            <div className="detail-error">
                <h2>Something went wrong</h2>
                <p>We couldn't load this property. It may have been removed, or there was a connection problem.</p>
                <Link to="/" className="back-link">&larr; Back to search</Link>
            </div>
        );
    }
     let photos = [];
    try {
        if (property && property.L_Photos) {
            photos = JSON.parse(property.L_Photos);
        }
    } catch (e) {
        photos = [];
    }

    return (
        <div className="detail-page">
            <Link to="/" className="back-link">← Back to search</Link>
        
            <PropertyImageGallery photos = {photos} address={property.L_Address}/>
            <div className="detail-header">
                <h1 className="detail-price">${property.L_SystemPrice}</h1>
                <p className="detail-address">{property.L_Address}, {property.L_City}, {property.L_State} {property.L_Zip}</p>

                <div className="stats">
                    <span className="stat"><strong>{property.L_Keyword2}</strong> Beds</span>
                    <span className="stat"><strong>{property.LM_Dec_3}</strong> Baths</span>
                    <span className="stat"><strong>{property.LM_Int2_3}</strong> Sqft</span>
                    <span className="stat"><strong>{property.YearBuilt}</strong> Built</span>
                </div>
            </div>

            <section className="detail-section">
            <h2>Description</h2>
            <p className="description">{property.L_Remarks}</p>
            </section>

            <section className="detail-section">
            <h2>Property Details</h2>
            <ul>
                <li>Listing ID: {property.L_ListingID}</li>
                <li>Year Built: {property.YearBuilt}</li>
                <li>Lot Size: {property.LotSizeAcres} acres</li>
                
            </ul>
            </section>

            <section className="detail-section">
            <h2>Location</h2>
            <PropertyMap lat={property.LMD_MP_Latitude} lng={property.LMD_MP_Longitude} />
            </section>

            <section className="detail-section">
            <h2>Open Houses</h2>
            {open.length === 0
                ? <p className="no-openhouse">No open houses scheduled</p>
                : (
                    <div className="openhouse-list">
                        {open.map((single, index) => (
                            <div className="openhouse-card" key={index}>
                                <p className="oh-date">{single.OpenHouseDate}</p>
                                <p className="oh-time">{single.OH_StartTime} - {single.OH_EndTime}</p>
                            </div>
                        ))}
                    </div>
                )
            }
        </section>
        </div>
    );
}

export default PropertyDetailPage;