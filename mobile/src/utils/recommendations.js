export function getDistanceKm(lat1, lon1, lat2, lon2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lon1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lon2 !== 'number'
  ) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function scoreListingForUser(listing, userPrefs, userLocation) {
  let score = 42;
  const reasons = [];

  if (userPrefs.preferredSize && userPrefs.preferredSize !== 'Tout') {
    if (listing.size === userPrefs.preferredSize) {
      score += 28;
      reasons.push(`Taille ${listing.size}`);
    }
  }

  const distanceKm = userLocation
    ? getDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        listing.latitude,
        listing.longitude
      )
    : null;

  if (typeof distanceKm === 'number') {
    if (distanceKm <= 5) {
      score += 20;
      reasons.push(`À ${distanceKm} km`);
    } else if (distanceKm <= 20) {
      score += 12;
      reasons.push(`À ${distanceKm} km`);
    } else {
      reasons.push(`${distanceKm} km`);
    }
  } else if (
    userPrefs.preferredCity &&
    listing.city.toLowerCase() === userPrefs.preferredCity.toLowerCase()
  ) {
    score += 15;
    reasons.push(listing.city);
  }

  if (listing.isBundle) {
    score += 9;
    reasons.push('Lot');
  }

  return {
    ...listing,
    distanceKm,
    matchScore: Math.min(score, 99),
    matchReasons: reasons,
  };
}