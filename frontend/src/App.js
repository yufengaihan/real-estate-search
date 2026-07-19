import {useState,useEffect} from 'react';
import {fetchProperties} from './api/client';
import ListingsPage from './Pages/ListingsPage';

function App()
{
  const [properties,setProperties] = useState([]);
  const [error,setError] = useState(null);
  const[loading,setLoading] = useState(true);
  const [total,setTotal] = useState(0);
  useEffect(()=>
  {
    async function loadProperties()
    {
      try{
      const data = await fetchProperties();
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
    loadProperties();
  },[]

  )
  if(loading)
  {
    return <p>loading...</p>;
  }
  if(error)
  {
    return <p>Error: {error}</p>;
  }

  return <ListingsPage properties = {properties}
  total = {total}/>;
}
export default App;

