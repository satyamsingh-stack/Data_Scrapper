# OpenStreetMap (Nominatim) Setup - 100% Free

This project uses OpenStreetMap's Nominatim API. It does not require an API key or a payment method.

## Optional (Recommended): Identify Your App

Nominatim asks clients to include a descriptive User-Agent and, ideally, a contact email. You can set these via environment variables.

### On Windows (PowerShell)

```powershell
$env:NOMINATIM_USER_AGENT="GoogleMapsLeadExtractor/1.0 (your-email@example.com)"
$env:NOMINATIM_EMAIL="your-email@example.com"
```

### Or create `backend/.env`

```
NOMINATIM_USER_AGENT=GoogleMapsLeadExtractor/1.0 (your-email@example.com)
NOMINATIM_EMAIL=your-email@example.com
```

If you use `.env`, ensure `dotenv` is loaded in `backend/src/server.js`.

## How It Works

1. Enter a business type and a city in the UI.
2. The backend queries Nominatim for places.
3. Results are mapped to leads and returned to the UI.

## Notes

- Nominatim is a geocoder, so phone numbers and websites may be unavailable for some results.
- If no results are found, the backend falls back to demo data.

Need more info?
- Nominatim usage policy and details: https://nominatim.org/
