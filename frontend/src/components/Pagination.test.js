import{render,screen,fireEvent} from '@testing-library/react';
import Pagination from './Pagination';

describe('Pagination component',()=>{

    test('disable next button on last page',()=>{
        render(<Pagination pageNumber={4} 
            currentPage = {4} 
            changePage = {jest.fn()}/>);
        expect(screen.getByRole('button',{name:/Next/i})).toBeDisabled();
    })

    test('disable previous button on first page',()=>{
        render(<Pagination pageNumber={4} 
            currentPage = {1} 
            changePage = {jest.fn()}/>);
        expect(screen.getByRole('button',{name:/Previous/i})).toBeDisabled();
    })

    test('calls changePage when pageNumberget is clicked',()=>
    {
        const mockChange = jest.fn();
        render(<Pagination pageNumber = {4}
        currentPage = {4}
        changePage = {mockChange}/>);

        fireEvent.click(screen.getByText('3'));
        expect(mockChange).toHaveBeenCalledWith(3);
    })

    test('calls changePage when previous is clicked',()=>
    {
        const mockChange = jest.fn();
        render(<Pagination pageNumber = {4}
        currentPage = {4}
        changePage = {mockChange}/>);
        fireEvent.click(screen.getByRole('button',{name:/Previous/i}));
        expect(mockChange).toHaveBeenCalledWith(3);
    })

    test('calls changePage when next is clicked',()=>
    {
        const mockChange = jest.fn();
        render(<Pagination pageNumber = {4}
        currentPage = {3}
        changePage = {mockChange}/>);
        fireEvent.click(screen.getByRole('button',{name:/Next/i}));
        expect(mockChange).toHaveBeenCalledWith(4);
    })

    test('first page: only one ellipsis',()=>{
        render(<Pagination pageNumber = {24}
        currentPage = {1}
        changePage = {jest.fn()}/>)

        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('24')).toBeInTheDocument();
        expect(screen.getAllByText('...')).toHaveLength(1);
    })

    test('last page: only one ellipsis',()=>{
        render(<Pagination pageNumber = {24}
        currentPage = {24}
        changePage = {jest.fn()}/>)

        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('24')).toBeInTheDocument();
        expect(screen.getAllByText('...')).toHaveLength(1);
    })

    test('middle page with two ellipsis', () => {
        render(<Pagination pageNumber={24} currentPage={12} changePage={jest.fn()} />);
        expect(screen.getByText('11')).toBeInTheDocument();
        expect(screen.getByText('12')).toBeInTheDocument();
        expect(screen.getByText('13')).toBeInTheDocument();
        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('24')).toBeInTheDocument();
        expect(screen.getAllByText('...')).toHaveLength(2);
    });
})

describe('Pagination visibility', () => {
    test('renders nothing when there is only one page', () => {
        const { container } = render(
            <Pagination pageNumber={1} currentPage={1} changePage={jest.fn()} />
        );
        expect(container).toBeEmptyDOMElement();
    });
});
