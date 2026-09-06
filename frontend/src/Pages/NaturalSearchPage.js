import './NaturalSearchPage.css';
import {useState} from 'react';
import {searchNatural} from '../api/client';

function NaturalSearchPage()
{
    async function handleSearch()
    {
        const data = await searchNatural(query);
    }
    const [query,setQuery] = useState('');
    return (
    <div className="natural-search-bar">
        <input 
        className = 'natural-search-input'
        type = "text"
        placeholder = "Describe the property you'are looking for"
        onChange = {(e)=>setQuery(e.target.value)}/>

        <button className="natural-search-button" onClick = {handleSearch}>
                
        Search
        </button>
    </div>
    
);
}
export default NaturalSearchPage;