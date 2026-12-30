import { render, screen, fireEvent } from '@testing-library/react';
import PropertyCard from './PropertyCard';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

const property = {
    L_ListingID: '123',
    L_SystemPrice: '750000',
    L_City: 'Austin',
    L_State: 'TX',
    L_Keyword2: '3',
    LM_Dec_3: '2',
    LM_Int2_3: '1800',
    L_Address: '1 Main St',
};

function renderCard(p = property) {
    return render(<PropertyCard property={p} />);
}

beforeEach(() => {
    mockNavigate.mockReset();
    localStorage.clear();
});

describe('PropertyCard', () => {
    test('renders the property price, location and stats', () => {
        renderCard();
        expect(screen.getByText(/\$750,000/)).toBeInTheDocument();
        expect(screen.getByText(/Austin/)).toBeInTheDocument();
        expect(screen.getByText(/3 Beds/)).toBeInTheDocument();
        expect(screen.getByText(/2 Baths/)).toBeInTheDocument();
        expect(screen.getByText(/1800 Sqft/)).toBeInTheDocument();
    });

    test('clicking the card navigates to the detail page', () => {
        renderCard();
        fireEvent.click(screen.getByText(/\$750,000/));
        expect(mockNavigate).toHaveBeenCalledWith('/property/123');
    });

    test('shows a placeholder when the property has no photos', () => {
        renderCard();
        expect(screen.getByText(/No photos available/i)).toBeInTheDocument();
    });

    test('clicking the favorite button does not navigate to the detail page', () => {
        renderCard();
        fireEvent.click(screen.getByRole('button', { name: /♡|♥/ }));
        expect(mockNavigate).not.toHaveBeenCalled();
    });
});
