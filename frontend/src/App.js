import {useState,useEffect} from 'react';
import {fetchProperties} from './api/client';
import ListingsPage from './Pages/ListingsPage';

function App()
{
  const [properties,setProperties] = useState([]);
  const [error,setError] = useState(null);
  const[loading,setLoading] = useState(true);
  const [total,setTotal] = useState(0);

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
    return <p>Error: {error}</p>;
  }

  return <ListingsPage properties = {properties}
  total = {total}
  loadProperties = {loadProperties}/>;
}
export default App;

