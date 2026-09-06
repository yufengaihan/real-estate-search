import {BrowserRouter,Routes,Route} from 'react-router-dom';
import ListingsPage from './Pages/ListingsPage'
import PropertyDetailPage from './Pages/PropertyDetailPage'
import FavoritesPage from './Pages/FavoritesPage'
function App()
{
  return(
    <BrowserRouter>
    <Routes>
      <Route path = '/' element = {<ListingsPage/>}/>
      <Route path = '/property/:id/' element = {<PropertyDetailPage/>}/>
      <Route path = '/favorites' element = {<FavoritesPage/>}/>
    </Routes>
    </BrowserRouter>
  )
}
export default App
