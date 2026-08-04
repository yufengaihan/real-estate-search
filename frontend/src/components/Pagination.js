import './Pagination.css';
function Pagination({pageNumber,currentPage,changePage})
{
    let pageNumbers = [];
    if(pageNumber<=1)
    {
        return null;
    }
    if(pageNumber<=7)
    {
    for(let i =1;i<=pageNumber;i++)
    {
        pageNumbers.push(i);
    }
    }
    else{
        const left = Math.max(2,currentPage-1);
        const right = Math.min(pageNumber-1,currentPage+1);
        pageNumbers.push(1);
        if(left>2)
        {
            pageNumbers.push('left-ellipsis');
        }
        for(let i=left;i<=right;i++)
        {
            pageNumbers.push(i);
        }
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