async function fetchProperties(filters = {})
{
    const params = new URLSearchParams();
    if(filters.city)
    {
        params.append('city',filters.city);
    }

    if (filters.zipcode)
    {
    params.append("zipcode", filters.zipcode);
    }

    if (filters.minPrice)
    {
    params.append("minPrice", filters.minPrice);
    }

    if (filters.maxPrice)
    {
    params.append("maxPrice", filters.maxPrice);
    }

    if (filters.beds)
    {
    params.append("beds", filters.beds);
    }

    if (filters.baths)
    {
    params.append("baths", filters.baths);
    }   

    if(filters.limit!==undefined)
    {
        params.append('limit',filters.limit);
    }

    if(filters.offset!==undefined)
    {
        params.append('offset',filters.offset);
    }
    const paramString = params.toString();

    const url = paramString
                ?`/api/properties?${paramString}`
                :`/api/properties`;

    const response = await fetch (url);
    if(!response.ok)
    {
        throw new Error('Failed to fetch properties');
    }
    const responseJ = await response.json();
    return responseJ;
}
export {fetchProperties};