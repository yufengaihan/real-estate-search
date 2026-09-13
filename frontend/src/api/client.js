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

async function fetchPropertyById(id)
{
    const response = await fetch(`/api/properties/${id}`);
    if(!response.ok)
    {
        throw new Error('Failed to fetch properties');
    }
    return response.json();
}

async function fetchOpenhouse(id)
{
    const response = await fetch(`/api/properties/${id}/openhouses`);
    if(!response.ok)
    {
        throw new Error('Failed to fetch properties');
    }
    return response.json();
}


async function searchNatural(query)
{
    const response = await fetch('/api/search/natural', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Search failed. Please try again.');
    }
    return data;
}

export {fetchProperties,fetchPropertyById,fetchOpenhouse,searchNatural};
