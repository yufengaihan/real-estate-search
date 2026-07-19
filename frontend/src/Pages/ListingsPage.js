import PropertyCard from '../components/PropertyCard';
import './ListingsPage.css';

function ListingsPage({properties,total})
{
    return(
    <div>
        <h1>ListingsPage</h1>
        <p>Showing {properties.length} of {total} properties</p>
        <div className = 'property-grid'>
        {
            properties.map((property)=>
                <PropertyCard
                key = {property.L_ListingID}
                property = {property}
                />)
        }
        </div>
    </div>
    )
}

export default ListingsPage;