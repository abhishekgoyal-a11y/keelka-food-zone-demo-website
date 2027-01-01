# Keelka Food Zone: demo website

Static site for **Keelka Food Zone** (Paratha Junction), Kanhai Road, Jharsa, Sector 39, Gurugram
([Google Maps](https://www.google.com/maps?cid=18320627890228078236)).

## Run it

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080).

## Files

| Path | Purpose |
|------|---------|
| `index.html`, `styles.css`, `main.js` | Home page |
| `menu.html` | Full menu. **Generated**: edit `data/menu.json`, then run `npm run menu` |
| `menu.css`, `menu.js` | Menu page styles; search, filter, section tabs |
| `data/menu.json` | Every dish and price, in English and Hindi |
| `effects.js` | Decorative motion only; the site works without it |
| `assets/originals/` | Source photos. After adding one: `npm install && npm run assets` (needs `cwebp`) |

Opening hours are set at the top of `main.js`, and shown in `index.html`. Run `npm run menu` after
changing the header or footer in `index.html`, because the menu page copies them.

## Where the details came from (1 January 2027)

- **Google Maps profile:** name, address, phone, hours, 5.0 rating from 13 reviews.
- **Shop sign and menu boards**, in the one Google Maps photo: dishes, prices, Paratha Junction,
  Rajasthani kachori, and "a unit of Keelka Hospitality".

## Photos

`shop.jpg` and `sign.jpg` are the real shop, from Google Maps. The food photos are **illustrative, not
the shop's own food**, and the site says so:

- `paratha.jpg`, `thali.jpg`, `rice-thali.jpg`: Unsplash License.
- `kachori.jpg`: [Kachori MA23](https://commons.wikimedia.org/wiki/File:Kachori_MA23.jpg) by Rajeeb Dutta,
  CC BY-SA 3.0, resized. Keep the footer credit while this photo is used.

## Confirm with the owner before go-live

- Phone number. Google Maps says 98288 31704 (used here); the shop sign says 98731 70498.
- Prices marked "Ask for price": plain, aloo and lachha paratha, and kachori. They were hidden in the photo.
- Two more ₹40 rice plates are hidden behind a pan, and the second dal chawal price (₹70) is faint.
- Hours for every day. Maps showed only Friday (11 AM to midnight).
- Real photos of their food, and permission to use the shop photo.
