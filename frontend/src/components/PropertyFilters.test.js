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

describe('PropertyFilters search and clear', () => {
    test('calls handleSearch with every entered value when Search is clicked', () => {
        const handleSearch = jest.fn();
        render(<PropertyFilters handleSearch={handleSearch} />);
        fireEvent.change(screen.getByLabelText(/city/i), { target: { value: 'Austin' } });
        fireEvent.change(screen.getByLabelText(/Zip\s*code/i), { target: { value: '90210' } });
        fireEvent.change(screen.getByLabelText(/minPrice/i), { target: { value: '100000' } });
        fireEvent.change(screen.getByLabelText(/maxPrice/i), { target: { value: '500000' } });
        fireEvent.change(screen.getByLabelText(/beds/i), { target: { value: '3' } });
        fireEvent.change(screen.getByLabelText(/baths/i), { target: { value: '2' } });
        fireEvent.click(screen.getByRole('button', { name: /search/i }));
        expect(handleSearch).toHaveBeenCalledWith({
            city: 'Austin',
            zipcode: '90210',
            minPrice: '100000',
            maxPrice: '500000',
            beds: '3',
            baths: '2',
        });
    });

    test('clear resets the inputs and searches with empty filters', () => {
        const handleSearch = jest.fn();
        render(<PropertyFilters handleSearch={handleSearch} />);
        const city = screen.getByLabelText(/city/i);
        fireEvent.change(city, { target: { value: 'Austin' } });
        expect(city.value).toBe('Austin');
        fireEvent.click(screen.getByRole('button', { name: /clear/i }));
        expect(city.value).toBe('');
        expect(handleSearch).toHaveBeenLastCalledWith({
            city: '',
            zipcode: '',
            minPrice: '',
            maxPrice: '',
            beds: '',
            baths: '',
        });
    });
});
