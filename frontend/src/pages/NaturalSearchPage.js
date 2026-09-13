import './NaturalSearchPage.css';
import {useState} from 'react';
import {searchNatural} from '../api/client';

function NaturalSearchPage({onResults})
{
    const [query,setQuery] = useState('');
    const [error,setError] = useState('');
    async function handleSearch()
    {
        try
        {
            const data = await searchNatural(query);
            onResults(data);
        }
        catch(error)
        {
            setError(error.message);
        }
    }
    return (
    <div className="natural-search-bar">
        <input 
        className = 'natural-search-input'
        type = "text"
        placeholder = "Describe the property you're looking for"
        onChange = {(e)=>setQuery(e.target.value)}/>

        <button className="natural-search-button" onClick = {handleSearch}>
                
        Search
        </button>
        {error && <p className="natural-search-error">{error}</p>}
    </div>
    
);
}
export default NaturalSearchPage;
