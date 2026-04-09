// public/JS/map.js
maptilersdk.config.apiKey = mapToken;

const map = new maptilersdk.Map({
    container: 'map', 
    style: maptilersdk.MapStyle.STREETS,
    center: listing.geometry.coordinates, // Dynamically uses DB coords
    zoom: 9
});

// Initialize the marker
const marker = new maptilersdk.Marker({ color: "#fe424d" })
    .setLngLat(listing.geometry.coordinates)
    .addTo(map);

// Create a popup but don't attach it to the marker yet
const hoverPopup = new maptilersdk.Popup({
    closeButton: false,
    closeOnClick: false,
    offset: 30
});

// Get the HTML element of the marker
const markerElement = marker.getElement();

// Add Hover Effect (Mouse Enter)
markerElement.addEventListener('mouseenter', () => {
    hoverPopup.setLngLat(listing.geometry.coordinates)
        .setHTML(`<h6>${listing.title}</h6><p>${listing.location}</p>`)
        .addTo(map);
});

// Remove Hover Effect (Mouse Leave)
markerElement.addEventListener('mouseleave', () => {
    hoverPopup.remove();
});