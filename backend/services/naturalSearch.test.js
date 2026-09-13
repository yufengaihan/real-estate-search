const mockCreate = jest.fn();
jest.mock('@anthropic-ai/sdk', () =>
    jest.fn().mockImplementation(() => ({ messages: { create: mockCreate } }))
);

const { extractFilters, validateFilters } = require('./naturalSearch');

describe('validateFilters', () => {
    test('keeps every well-formed field', () => {
        const out = validateFilters({
            city: 'Portland',
            zipcode: '97201',
            minPrice: 100000,
            maxPrice: 500000,
            beds: 3,
            baths: 2,
        });
        expect(out).toEqual({
            city: 'Portland',
            zipcode: '97201',
            minPrice: 100000,
            maxPrice: 500000,
            beds: 3,
            baths: 2,
        });
    });

    test('drops null, junk strings and negatives', () => {
        expect(
            validateFilters({ city: null, zipcode: 'abc', minPrice: 'cheap', beds: -1 })
        ).toEqual({});
    });

    test('returns {} for non-object input', () => {
        expect(validateFilters(null)).toEqual({});
        expect(validateFilters([1, 2])).toEqual({});
    });

    test('rejects a zipcode that is not exactly 5 digits', () => {
        expect(validateFilters({ zipcode: '9021' })).toEqual({});
    });

    test('floors fractional bed counts', () => {
        expect(validateFilters({ beds: 3.9 })).toEqual({ beds: 3 });
    });

    test('drops an inverted price range instead of querying it', () => {
        expect(validateFilters({ minPrice: 900000, maxPrice: 100000 })).toEqual({});
    });
});

describe('extractFilters', () => {
    beforeEach(() => mockCreate.mockReset());

    test('parses the JSON returned by the model', async () => {
        mockCreate.mockResolvedValue({ content: [{ text: '{"city":"Portland"}' }] });
        await expect(extractFilters('homes in portland')).resolves.toEqual({ city: 'Portland' });
    });

    test('strips markdown code fences before parsing', async () => {
        mockCreate.mockResolvedValue({ content: [{ text: '```json\n{"beds":3}\n```' }] });
        await expect(extractFilters('3 bed homes')).resolves.toEqual({ beds: 3 });
    });

    test('throws SyntaxError when the output is not JSON', async () => {
        mockCreate.mockResolvedValue({ content: [{ text: 'not json at all' }] });
        await expect(extractFilters('junk')).rejects.toBeInstanceOf(SyntaxError);
    });
});
