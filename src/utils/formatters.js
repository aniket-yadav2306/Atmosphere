import { format, parseISO } from 'date-fns'

// Convert Celsius to Fahrenheit
export function cToF(c) {
  return parseFloat(((c * 9) / 5 + 32).toFixed(1))
}

// Format time to HH:mm
export function formatTime(isoStr) {
  if (!isoStr) return '--'
  try {
    return format(parseISO(isoStr), 'HH:mm')
  } catch {
    return '--'
  }
}

// Format date for display
export function formatDate(date) {
  return format(date, 'EEEE, dd MMM yyyy')
}

// Convert UTC time to IST (UTC+5:30)
export function toIST(isoStr) {
  if (!isoStr) return '--'
  try {
    const date = parseISO(isoStr)
    const utcMs = date.getTime()
    const istMs = utcMs + 5.5 * 60 * 60 * 1000
    const ist = new Date(istMs)
    return `${String(ist.getUTCHours()).padStart(2, '0')}:${String(ist.getUTCMinutes()).padStart(2, '0')}`
  } catch {
    return '--'
  }
}

// Get compass direction from degrees
export function degToCompass(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  return dirs[Math.round(deg / 22.5) % 16] || '--'
}

// Format visibility (in meters to km)
export function formatVisibility(m) {
  if (m === null || m === undefined) return '--'
  if (m >= 1000) return `${(m / 1000).toFixed(1)} km`
  return `${m} m`
}

// Slice hourly data for a specific date
export function getHourlyForDate(hourlyTimes, values, date) {
  const dateStr = format(date, 'yyyy-MM-dd')
  return hourlyTimes.reduce((acc, t, i) => {
    if (t.startsWith(dateStr)) {
      acc.push({ time: t.slice(11, 16), value: values[i], index: i })
    }
    return acc
  }, [])
}

// Get current hour index in hourly array
export function getCurrentHourIndex(hourlyTimes) {
  const now = new Date()
  const nowStr = format(now, "yyyy-MM-dd'T'HH")
  const idx = hourlyTimes.findIndex((t) => t.startsWith(nowStr))
  return idx >= 0 ? idx : 0
}
