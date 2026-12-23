/** Height at which the top edge of the sun touches the horizon, in degrees. */
export const SUNRISE_HEIGHT = -0.833

export function sunHeight(time: number, latitude: number, longitude: number): number {
  const radians = Math.PI / 180
  const daysSince2000 = time / 86_400_000 - 10957.5
  const anomaly = (357.529 + 0.98560028 * daysSince2000) * radians
  const sunLongitude =
    (280.459 + 0.98564736 * daysSince2000 + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * radians
  const earthTilt = 23.439 * radians
  const rightAscension = Math.atan2(Math.cos(earthTilt) * Math.sin(sunLongitude), Math.cos(sunLongitude))
  const declination = Math.asin(Math.sin(earthTilt) * Math.sin(sunLongitude))
  const skyRotation = (18.697374558 + 24.06570982441908 * daysSince2000) * 15
  const hourAngle = (skyRotation + longitude) * radians - rightAscension
  const sineOfHeight =
    Math.sin(latitude * radians) * Math.sin(declination) +
    Math.cos(latitude * radians) * Math.cos(declination) * Math.cos(hourAngle)

  return Math.asin(sineOfHeight) / radians
}

export function isSunUp(time: number, latitude: number, longitude: number): boolean {
  return sunHeight(time, latitude, longitude) > SUNRISE_HEIGHT
}
