// src/data/pakistan-provinces.ts — Simplified GeoJSON for Pakistan provinces
// These are approximate boundaries for visual display purposes

export const PAKISTAN_GEOJSON: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: [
        {
            type: 'Feature',
            properties: { name: 'Punjab', id: 'PB' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [69.5, 28.5], [71.0, 28.0], [72.5, 28.5], [74.0, 29.5],
                    [74.5, 30.5], [75.0, 31.5], [74.8, 32.5], [74.0, 33.0],
                    [73.0, 33.5], [72.0, 33.0], [71.0, 32.5], [70.5, 31.5],
                    [70.0, 30.5], [69.5, 29.5], [69.5, 28.5]
                ]]
            }
        },
        {
            type: 'Feature',
            properties: { name: 'Sindh', id: 'SD' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [66.5, 23.5], [68.0, 23.8], [69.5, 24.5], [70.5, 25.5],
                    [71.0, 26.5], [71.0, 27.5], [70.5, 28.5], [69.5, 28.5],
                    [68.5, 28.0], [67.5, 27.0], [67.0, 26.0], [66.5, 25.0],
                    [66.5, 23.5]
                ]]
            }
        },
        {
            type: 'Feature',
            properties: { name: 'Balochistan', id: 'BA' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [61.0, 25.0], [62.5, 25.0], [64.0, 25.5], [66.0, 24.0],
                    [66.5, 25.0], [67.5, 27.0], [68.5, 28.0], [69.5, 28.5],
                    [69.5, 29.5], [70.0, 30.5], [69.0, 31.0], [67.5, 31.5],
                    [66.5, 31.0], [65.0, 30.5], [63.5, 29.5], [62.0, 28.5],
                    [61.0, 27.5], [60.5, 26.5], [61.0, 25.0]
                ]]
            }
        },
        {
            type: 'Feature',
            properties: { name: 'Khyber Pakhtunkhwa', id: 'KP' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [69.5, 31.5], [70.5, 31.5], [71.0, 32.5], [72.0, 33.0],
                    [73.0, 33.5], [72.5, 34.5], [72.0, 35.5], [71.0, 36.0],
                    [70.0, 35.5], [69.5, 34.5], [69.0, 33.5], [69.0, 32.5],
                    [69.5, 31.5]
                ]]
            }
        },
        {
            type: 'Feature',
            properties: { name: 'Gilgit-Baltistan', id: 'GB' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [73.0, 35.0], [74.0, 35.0], [75.5, 35.5], [77.0, 36.0],
                    [77.0, 37.0], [76.0, 37.0], [75.0, 36.5], [74.0, 36.5],
                    [73.0, 36.0], [72.5, 35.5], [73.0, 35.0]
                ]]
            }
        },
        {
            type: 'Feature',
            properties: { name: 'Azad Jammu & Kashmir', id: 'AJK' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [73.0, 33.5], [74.0, 33.0], [74.8, 33.5], [75.0, 34.5],
                    [74.5, 35.0], [73.5, 35.0], [73.0, 34.5], [73.0, 33.5]
                ]]
            }
        },
        {
            type: 'Feature',
            properties: { name: 'Islamabad Capital Territory', id: 'ICT' },
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [72.8, 33.5], [73.2, 33.5], [73.3, 33.8],
                    [73.0, 33.9], [72.8, 33.7], [72.8, 33.5]
                ]]
            }
        },
    ],
};
