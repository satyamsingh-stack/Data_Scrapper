const axios = require('axios');

// Use OpenStreetMap/Nominatim - no API key required.
async function searchOpenStreetMap(query) {
  try {
    console.log(`Searching OpenStreetMap for: "${query}"`);

    const email = process.env.NOMINATIM_EMAIL || '';
    const userAgent =
      process.env.NOMINATIM_USER_AGENT ||
      (email
        ? `GoogleMapsLeadExtractor/1.0 (${email})`
        : 'GoogleMapsLeadExtractor/1.0 (contact@example.com)');

    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: query,
        format: 'jsonv2',
        limit: 50,
        addressdetails: 1,
        namedetails: 1,
        extratags: 1,
        email: email || undefined
      },
      headers: {
        'User-Agent': userAgent
      },
      timeout: 15000
    });

    if (!response.data || response.data.length === 0) {
      console.log('No results found on OpenStreetMap');
      return [];
    }

    const results = [];

    response.data.slice(0, 50).forEach((place, index) => {
      const address = place.address || {};
      const extratags = place.extratags || {};
      const name =
        place.namedetails?.name ||
        place.name ||
        (place.display_name ? place.display_name.split(',')[0] : 'Not Available');

      const phone =
        extratags['contact:phone'] ||
        extratags.phone ||
        address.phone ||
        'Not Available';

      const website =
        extratags.website ||
        extratags['contact:website'] ||
        address.website ||
        'Not Available';

      results.push({
        name: name || 'Not Available',
        phone: phone || 'Not Available',
        address: place.display_name || 'Not Available',
        website: website || 'Not Available',
        rating: 'Not Available',
        position: index + 1,
        source: 'OpenStreetMap (Nominatim, no API key)',
        latitude: place.lat,
        longitude: place.lon,
        type: place.type
      });

      console.log(`[${index + 1}] ${name || 'Not Available'}`);
    });

    console.log(`Found ${results.length} results from OpenStreetMap`);
    return results.length > 0 ? results : null;
  } catch (error) {
    console.error('OpenStreetMap error:', error.message);
    return null;
  }
}

module.exports = searchOpenStreetMap;
