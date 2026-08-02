import { fetchProperties} from "./client";

test('fetch all the properties without filters', async()=>
{
    const fakedata = {
        total:1,
        results:[
            {
              L_City: 'Beverly Hills'
            }
        ]
    }
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(fakedata)
    });

    const data = await fetchProperties();
    expect(global.fetch).toHaveBeenCalledWith('/api/properties');
    expect(data).toEqual(fakedata);
});

test('fetch all the properties with city filter', async()=>
{
    const fakedata = {
        total:1,
        results:[
            {
              L_City: 'Beverly Hills'
            }
        ]
    }
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(fakedata)
    });

    const data = await fetchProperties({city:'Beverly Hills'});
    expect(global.fetch).toHaveBeenCalledWith('/api/properties?city=Beverly+Hills');
    expect(data).toEqual(fakedata);
});

test('throw an error', async()=>
{
    
    global.fetch = jest.fn().mockResolvedValue({
        ok: false,
    });

    await expect(fetchProperties())
    .rejects
    .toThrow('Failed to fetch properties')
});