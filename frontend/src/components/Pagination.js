import './Pagination.css';
function Pagination({pageNumber,currentPage,changePage})
{
    let pageNumbers = [];
    // Nothing to page through with 0 or 1 pages, so render no control at all.
    if(pageNumber<=1)
    {
        return null;
    }
    // Few enough pages that they all fit — show every number, no ellipsis.
    if(pageNumber<=7)
    {
    for(let i =1;i<=pageNumber;i++)
    {
        pageNumbers.push(i);
    }
    }
    else{
        // Sliding window: always show the first (1) and last (pageNumber) pages, plus
        // a window of [currentPage-1, currentPage+1] around the current page. left/right
        // are clamped to (2 .. pageNumber-1) so the window never collides with 1 or last.
        const left = Math.max(2,currentPage-1);
        const right = Math.min(pageNumber-1,currentPage+1);
        pageNumbers.push(1);
        // Only insert an ellipsis when there is a real gap — i.e. the window starts
        // beyond page 2. If left === 2 the numbers are already contiguous.
        if(left>2)
        {
            pageNumbers.push('left-ellipsis');
        }
        for(let i=left;i<=right;i++)
        {
            pageNumbers.push(i);
        }
        // Same on the right: ellipsis only if the window ends before the second-to-last page.
        if(right<pageNumber-1)
        {
            pageNumbers.push('right-ellipsis');
        }
        pageNumbers.push(pageNumber);
    }
    return(
        <div className='pagination'>
            <button className = 'forward'
            disabled = {currentPage ===1 }
            onClick={()=>changePage(currentPage-1)}>
                &lt;&nbsp;&nbsp;&nbsp;&nbsp;Previous
            </button>

            {
                pageNumbers.map((number) =>{
                    if(number==='left-ellipsis'||number==='right-ellipsis')
                    {
                        return <span key = {number}>...</span>;
                    }
                    else{
                    return <button className={currentPage===number ? 'active':'button' }key = {number} 
                    onClick={()=>changePage(number)}>{number}</button>
                    }
            })
            }
            <button className = 'backward'
            disabled = {currentPage ===pageNumber}
            onClick={()=>changePage(currentPage+1)}>
                Next&nbsp;&nbsp;&nbsp;&nbsp;&gt;
            </button>
        </div>
    )
}

export default Pagination;