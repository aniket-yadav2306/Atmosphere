import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Suspense } from 'react'
import Header from './components/layout/Header'
import CurrentWeather from './pages/CurrentWeather'
import Historical from './pages/Historical'
import { useGeolocation } from './hooks/useGeolocation'
import { LoadingSpinner } from './components/ui/LoadingSkeleton'

export default function App() {
  const { location: gpsLocation, locationName: gpsName, loading: locLoading } = useGeolocation()

  // City search can override GPS location
  const [searchedLocation, setSearchedLocation] = useState(null)
  const [searchedName, setSearchedName] = useState(null)

  const location = searchedLocation ?? gpsLocation
  const locationName = searchedName ?? gpsName

  const handleCitySelect = (city) => {
    setSearchedLocation({ lat: city.lat, lon: city.lon })
    setSearchedName(city.label)
  }

  const handleResetToGPS = () => {
    setSearchedLocation(null)
    setSearchedName(null)
  }

  return (
    <>
      <Header
        locationName={locationName}
        onCitySelect={handleCitySelect}
        onResetToGPS={handleResetToGPS}
        isSearchOverride={!!searchedLocation}
      />
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<CurrentWeather location={location} />} />
          <Route path="/historical" element={<Historical location={location} />} />
        </Routes>
      </Suspense>
    </>
  )
}
