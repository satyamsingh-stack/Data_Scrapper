const axios = require('axios');

const CATEGORY_MAP = {
  restaurant: { key: 'amenity', value: 'restaurant' },
  cafe: { key: 'amenity', value: 'cafe' },
  hotel: { key: 'tourism', value: 'hotel' },
  salon: { key: 'shop', value: 'hairdresser' },
  bar: { key: 'amenity', value: 'bar' },
  pub: { key: 'amenity', value: 'pub' },
  bakery: { key: 'shop', value: 'bakery' },
  pharmacy: { key: 'amenity', value: 'pharmacy' },
  gym: { key: 'leisure', value: 'fitness_centre' },
  supermarket: { key: 'shop', value: 'supermarket' }
};

function buildAddress(tags) {
  if (!tags) return 'Not Available';
  if (tags['addr:full']) return tags['addr:full'];

  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'],
    tags['addr:city'],
    tags['addr:state'],
    tags['addr:postcode']
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(', ') : 'Not Available';
}

function pickPhone(tags) {
  if (!tags) return null;
  return tags['contact:phone'] || tags.phone || tags['contact:mobile'] || tags.mobile || null;
}

async function geocodeCityToBbox(city) {
  const email = process.env.NOMINATIM_EMAIL || '';
  const userAgent =
    process.env.NOMINATIM_USER_AGENT ||
    (email ? `OSMOverpassLeadExtractor/1.0 (${email})` : 'OSMOverpassLeadExtractor/1.0');

  const response = await axios.get('https://nominatim.openstreetmap.org/search', {
    params: {
      q: city,
      format: 'jsonv2',
      limit: 1,
      addressdetails: 0,
      polygon_geojson: 0,
      email: email || undefined
    },
    headers: {
      'User-Agent': userAgent
    },
    timeout: 15000
  });

  if (!response.data || response.data.length === 0) {
    return null;
  }

  const bbox = response.data[0].boundingbox;
  if (!bbox || bbox.length !== 4) return null;

  const south = parseFloat(bbox[0]);
  const north = parseFloat(bbox[1]);
  const west = parseFloat(bbox[2]);
  const east = parseFloat(bbox[3]);

  if ([south, north, west, east].some((v) => Number.isNaN(v))) return null;

  return { south, north, west, east };
}

async function fetchOverpassBusinesses(city, category) {
  const bbox = await geocodeCityToBbox(city);
  if (!bbox) {
    return { error: 'City not found', results: [] };
  }

  const normalized = (category || '').trim().toLowerCase();
  const mapping = CATEGORY_MAP[normalized] || { key: 'amenity', value: normalized };

  const bboxString = `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
  const phoneFilters = [
    '["phone"]',
    '["contact:phone"]',
    '["mobile"]',
    '["contact:mobile"]'
  ];

  const blocks = phoneFilters
    .map(
      (filter) => `\n    node["${mapping.key}"="${mapping.value}"]${filter}(${bboxString});\n    way["${mapping.key}"="${mapping.value}"]${filter}(${bboxString});\n    relation["${mapping.key}"="${mapping.value}"]${filter}(${bboxString});`
    )
    .join('');

  const query = `[out:json][timeout:25];(${blocks}\n  );out center tags;`;

  const response = await axios.post('https://overpass-api.de/api/interpreter', query, {
    headers: { 'Content-Type': 'text/plain' },
    timeout: 30000
  });

  const elements = response.data && response.data.elements ? response.data.elements : [];

  const results = elements
    .map((el) => {
      const tags = el.tags || {};
      const phone = pickPhone(tags);
      if (!phone) return null;

      const name = tags.name || 'Not Available';
      const address = buildAddress(tags);
      const latitude = el.lat || (el.center && el.center.lat) || null;
      const longitude = el.lon || (el.center && el.center.lon) || null;

      return {
        name,
        phone,
        address,
        latitude,
        longitude,
        category: normalized
      };
    })
    .filter(Boolean)
    .filter((item) => item.latitude !== null && item.longitude !== null);

  return { error: null, results };
}

module.exports = fetchOverpassBusinesses;
