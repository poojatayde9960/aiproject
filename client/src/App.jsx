

import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import ServiceCards from './componet/ServiceCards'
import ServiceList from './componet/ServiceList'
// import NearbySearch from './pages/NearbySearch'

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home />}>
          <Route index element={<ServiceCards />} />
          {/* <Route path='nearbySearch' element={<NearbySearch />} /> */}
          <Route path='card' element={<ServiceCards />} />
          <Route path='list' element={<ServiceList />} />
        </Route>
        <Route path='*' element={<h1>Page Not Found</h1>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
