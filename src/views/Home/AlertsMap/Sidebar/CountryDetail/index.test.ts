import { InMemoryCache } from '@apollo/client';
import {
    expect,
    test,
} from 'vitest';

import {
    CountryAdmin1Document,
    CountryDetailDocument,
} from '#generated/types/graphql';

test('a late country response keeps the filtered Admin 1 count', () => {
    const cache = new InMemoryCache();
    const country = { __typename: 'CountryType' as const, id: '1', name: 'Country' };
    const admin = { __typename: 'Admin1Type' as const, id: '2', name: 'Province' };
    const list = {
        query: CountryAdmin1Document,
        variables: { countryId: country.id, alertFilters: { DISTINCT: true } },
    };

    cache.writeQuery({
        ...list,
        data: {
            public: {
                __typename: 'PublicQuery',
                id: 'public',
                country: {
                    ...country,
                    admin1s: [{ ...admin, ifrcGoId: '3', filteredAlertCount: 4 }],
                },
            },
        },
    });

    // Only fields selected by the detail query are written to the cache.
    // Without alertFilters the server returns null for filteredAlertCount.
    const details = {
        ...country,
        bbox: null,
        iso3: 'XXX',
        ifrcGoId: '4',
        alertCount: 7,
        admin1s: [{ ...admin, countryId: country.id, filteredAlertCount: null }],
    };
    cache.writeQuery({
        query: CountryDetailDocument,
        variables: { countryId: country.id },
        data: { public: { __typename: 'PublicQuery', id: 'public', country: details } },
    });

    expect(cache.readQuery(list)?.public.country?.admin1s[0].filteredAlertCount).toBe(4);
});
