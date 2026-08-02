function Pagination({pageNumber,currentPage,changePage})
{
    let pageNumbers = [];
    if(pageNumber<=7)
    {
    for(let i =1;i<=pageNumber;i++)
    {
        pageNumbers.push(i);
    }
    }
    else{
        pageNumbers = [1,2,3,4,5,6,7,"...",pageNumber];
    }
    return(
        <div>
            <button onClick={()=>changePage(currentPage-1)}>
                &lt;
            </button>

            {
                pageNumbers.map((number) =>{
                    if(number==='...')
                    {
                        return <span>...</span>;
                    }
                    else{
                    return <button onClick={()=>changePage(number)}>{number}</button>
                    }
            })
            }
            <button onClick={()=>changePage(currentPage+1)}>
                &gt;
            </button>
        </div>
    )
}

export default Pagination;