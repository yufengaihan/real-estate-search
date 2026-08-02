import {fireEvent, render,screen} from '@testing-library/react';
import PropertyFilters from './PropertyFilters';

describe('PropertyFilters',()=>
{
    test('renders all filter inputs',()=>{
        render(<PropertyFilters/>);
        expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Zip\s*code/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/minPrice/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/maxPrice/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/beds/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/baths/i)).toBeInTheDocument();
    })

    test('render search and clear button',()=>
    {
        render(<PropertyFilters/>);
        expect(screen.getByRole('button',{name:/search/i})).toBeInTheDocument();
        expect(screen.getByRole('button',{name:/clear/i})).toBeInTheDocument();
    })

    test('updates city input when typing',()=>
    {
        render(<PropertyFilters/>);
        const cityInput = screen.getByLabelText(/city/i);
        fireEvent.change(cityInput,{
            target:{
                value: 'austin'
            }
        });
        expect(cityInput.value).toBe('austin');
    })
})