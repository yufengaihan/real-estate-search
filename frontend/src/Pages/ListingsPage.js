import PropertyCard from '../components/PropertyCard';
import './ListingsPage.css';
import PropertyFilters from '../components/PropertyFilters';
import {useState} from 'react';
import Pagination from '../components/Pagination';

function ListingsPage({properties,total,loadProperties})
{
    const [currentPage,setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(20);
    const [activeFilters,setActiveFilters] = useState({});

    const pageNumber = Math.ceil(total/itemsPerPage);

    function handleSearch(filters)
       {
              setActiveFilters(filters);
              setCurrentPage(1);
              loadProperties(filters);
       }

       
    function changePage(number)
    {
        setCurrentPage(number);
        loadProperties({
            ...activeFilters,
            limit: itemsPerPage,
            offset:(number-1)*itemsPerPage
        }
        );
        window.scrollTo(0,0);
    }
    const start = total === 0 ? 0 : (currentPage-1)*itemsPerPage+1;
    const end = Math.min(currentPage*itemsPerPage,total)

    return(
    <div className = 'listing-page'>
        <h1>ListingsPage</h1>
        <p>Showing {start}-{end} of {total} properties</p>
        <PropertyFilters handleSearch = {handleSearch}/>
        {properties.length===0
        ? (<div className='noresult'>
            No homes match your search.
            Try adjusting your filters or clear them to see more properties.
          </div>)
        :(
        <>
        <div className = 'property-grid'>
        {
            properties.map((property)=>
                <PropertyCard
                key = {property.L_ListingID}
                property = {property}
                />)
        } 
        </div>

        <Pagination pageNumber={pageNumber}
        changePage = {changePage}
        currentPage = {currentPage}/>
        </>

        
        )    

  
}
    </div>
    )
}

export default ListingsPage;