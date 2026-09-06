       import { useState } from "react";
       import './PropertyFilters.css';

       function PropertyFilters({handleSearch})
       {
       const[filters, setFilters] = useState
       ({
              city: '',
              zipcode: '',
              minPrice : '',
              maxPrice : '',
              beds : '',
              baths : ''
              
       })

       function handleClear()
       {
         const empty = {
              city: '',
              zipcode: '',
              minPrice: '',
              maxPrice: '',
              beds: '',
              baths: ''
         };
         setFilters(empty);
         handleSearch(empty);
       }

       return(
       <div className="filters-container">
       <div className = 'filters-item'>
       <label htmlFor = 'city' className = 'label'>City</label>
       <input id = "city"
              type = "text"
              value = {filters.city}
              onChange={(event) =>
              setFilters({
              ...filters,
              city: event.target.value
              })

              }/>
              </div>

       <div className = 'filters-item'>
       <label htmlFor  = 'ZIPcode' className = 'label'> ZIP code</label>
       <input id = 'ZIPcode'
              type = 'text'
              value = {filters.zipcode}
              onChange = {(event) =>
              setFilters({
                     ...filters,
                     zipcode: event.target.value
              })
              }/>
       </div>

       <div className = 'filters-item'>
       <label htmlFor = 'minPrice' className = 'label'> minPrice</label>
       <input id = 'minPrice'
              type = 'text'
              value = {filters.minPrice}
              onChange = {(event)=>
              setFilters({
              ...filters, 
              minPrice: event.target.value})}/>
       </div>

       <div className = 'filters-item'>
       <label htmlFor = 'maxPrice' className = 'label'> maxPrice</label>
       <input id = 'maxPrice'
              type = 'text'
              value = {filters.maxPrice}
              onChange = {(event)=>
              setFilters({
              ...filters, 
              maxPrice: event.target.value})}/>
       </div>

       <div className = 'filters-item'>
       <label htmlFor = 'beds' className = 'label'> Beds</label>
       <select id = 'beds'
              value = {filters.beds}
              onChange = {(event)=>
              setFilters({
              ...filters, 
              beds: event.target.value})}>
              
              <option value = ''> Any </option>
              <option value = '1'> 1+ </option>
              <option value = '2'> 2+ </option>
              <option value = '3'> 3+ </option>
              <option value = '4'> 4+ </option>
              <option value = '5'> 5+ </option>
       </select>
       </div>

       <div className = 'filters-item'>
       <label htmlFor = 'baths' className = 'label'> Baths</label>
       <select id = 'baths'
              value = {filters.baths}
              onChange = {(event)=>
              setFilters({
              ...filters, 
              baths: event.target.value})}>

              <option value = ''> Any </option>
              <option value = '1'> 1+ </option>
              <option value = '2'> 2+ </option>
              <option value = '3'> 3+ </option>
              <option value = '4'> 4+ </option>
              <option value = '5'> 5+ </option>
       </select>
       </div>

       <div className="filter-button">
       <div className="search-button"> 
       <button onClick={()=>handleSearch(filters)}> search </button>
       </div>
       <div className = "clear-button">
       <button onClick = {()=>handleClear()}> clear </button>
       </div>
       </div>

       </div>

       )
       }
       export default PropertyFilters;