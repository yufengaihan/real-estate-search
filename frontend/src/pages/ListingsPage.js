import PropertyCard from '../components/PropertyCard';
import './ListingsPage.css';
import PropertyFilters from '../components/PropertyFilters';
import Pagination from '../components/Pagination';
import {useState,useEffect} from 'react';
import {Link} from 'react-router-dom';
import {fetchProperties} from '../api/client';
import NaturalSearchPage from './NaturalSearchPage';
import useFavorites from '../hooks/useFavorites';

function ListingsPage()
{


  const [properties,setProperties] = useState([]);
  const [error,setError] = useState(null);
  const[loading,setLoading] = useState(true);
  const [total,setTotal] = useState(0);
  const [currentPage,setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [activeFilters,setActiveFilters] = useState({});
  const [sort,setSort] = useState({ sortBy: '', sortOrder: '' });
  const { favorites } = useFavorites();
  const pageNumber = Math.ceil(total/itemsPerPage);

  async function loadProperties(filters = {})
    {
      try{
      const data = await fetchProperties(filters);
      setProperties(data.results);
      setTotal(data.total);
      }
      catch(error)
      {
        setError(error.message);
      }
      finally
      {
        setLoading(false);
      }

    }

  useEffect(()=>
  {
    loadProperties();
  },[]

  )



  if(loading)
  {
    return <p>loading...</p>;
  }
  if(error)
  {
    return <p className="listing-error">Error: {error}</p>;
  }



    function handleSearch(filters)
       {
              setActiveFilters(filters);
              setSort({ sortBy: '', sortOrder: '' });
              setCurrentPage(1);
              loadProperties(filters);
       }

    function handleNaturalResults(data)
    {
        setActiveFilters({});
        setSort({ sortBy: '', sortOrder: '' });
        setCurrentPage(1);
        setProperties(data.results);
        setTotal(data.total);
    }

    function handleSort(event)
    {
        const value = event.target.value;
        let nextSort = { sortBy: '', sortOrder: '' };
        if (value)
        {
            const parts = value.split('-');
            nextSort = { sortBy: parts[0], sortOrder: parts[1] };
        }
        setSort(nextSort);
        setCurrentPage(1);
        loadProperties({ ...activeFilters, ...nextSort, limit: itemsPerPage, offset: 0 });
    }


    function changePage(number)
    {
        setCurrentPage(number);
        loadProperties({
            ...activeFilters,
            ...sort,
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
        <header className="listing-header">
            <h1 className="listing-title">IDX Exchange</h1>
            <p className="listing-subtitle">Find your next home</p>
        </header>
        <div className="listing-toolbar">
            <Link to="/favorites" className="favorites-link">♥ Favorites ({favorites.length})</Link>
        </div>
        <NaturalSearchPage onResults={handleNaturalResults}/>
        <PropertyFilters handleSearch = {handleSearch}/>
        <div className="listing-controls">
            <p className="results-count">Showing {start}-{end} of {total} properties</p>
            <select className="sort-select" value={sort.sortBy ? `${sort.sortBy}-${sort.sortOrder}` : ''} onChange={handleSort}>
                <option value="">Sort by</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="date-desc">Newest</option>
                <option value="sqft-desc">Largest</option>
                <option value="beds-desc">Most Beds</option>
            </select>
        </div>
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
