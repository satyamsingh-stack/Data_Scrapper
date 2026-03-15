const searchOpenStreetMap = require('./googleMapsAPI');

async function scrapeMaps(query) {
  console.log(`Searching OpenStreetMap for: "${query}"`);

  const apiResults = await searchOpenStreetMap(query);
  if (apiResults && apiResults.length > 0) {
    console.log('Using OpenStreetMap (Nominatim) results');
    return apiResults;
  }

  console.log('OpenStreetMap returned no results, using demo data fallback');
  return generateDemoData(query, 50);
}

function generateDemoData(query, count = 50) {
  const [business, location] = query.split(' in ');
  const locationName = location?.trim() || 'Location';

  const results = [];

  for (let i = 1; i <= count; i++) {
    const firstDigit = Math.floor(Math.random() * 4) + 6;
    const phone = `+91-${firstDigit}${Math.floor(Math.random() * 1000000000)
      .toString()
      .padStart(9, '0')}`;

    results.push({
      name: `${business || 'Business'} Specialist - ${locationName} | Business #${i}`,
      phone: phone,
      address: `${Math.floor(Math.random() * 500) + 1} ${[
        'Main Street',
        'Business Street',
        'Commercial Road',
        'Market Street',
        'Trade Avenue'
      ][Math.floor(Math.random() * 5)]}, ${locationName}`,
      website: 'Not Available',
      rating: `${(3.5 + Math.random() * 1.5).toFixed(1)} stars`,
      position: i,
      source: 'Demo Data (No API Key)'
    });
  }

  return results;
}

module.exports = scrapeMaps;
