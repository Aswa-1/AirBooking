
import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API = 'http://127.0.0.1:8000/api/'

const emptyFlight = {
  flight_number: '',
  airline: '',
  source: '',
  source_airport: '',
  destination: '',
  destination_airport: '',
  departure_time: '',
  arrival_time: '',
  price: '',
  total_seats: '',
  available_seats: '',
  status: 'on_time',
}

function toDateTimeLocal(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )

  return localDate.toISOString().slice(0, 16)
}

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)

  const [registrationData, setRegistrationData] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
  })

  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem('access')
  )

  const [user, setUser] = useState(null)

  // Customer states
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState('')
  const [flights, setFlights] = useState([])
  const [myBookings, setMyBookings] = useState([])

  // Admin states
  const [pendingUsers, setPendingUsers] = useState([])
  const [adminFlights, setAdminFlights] = useState([])
  const [adminBookings, setAdminBookings] = useState([])
  const [bookingStatistics, setBookingStatistics] = useState(null)
  const [activeAdminSection, setActiveAdminSection] = useState('')
  const [showFlightForm, setShowFlightForm] = useState(false)
  const [editingFlightId, setEditingFlightId] = useState(null)
  const [flightForm, setFlightForm] = useState(emptyFlight)

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const authHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('access')}`,
  })

  // Get logged-in user details
  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(`${API}auth/me/`, {
        headers: authHeaders(),
      })

      setUser(response.data)
      setLoggedIn(true)
    } catch (error) {
      logout()
      setMessage('Session expired. Please login again.')
    }
  }

  // Check existing login session
  useEffect(() => {
    if (localStorage.getItem('access')) {
      fetchCurrentUser()
    }
  }, [])

  // Login
  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.post(`${API}auth/login/`, {
        username,
        password,
      })

      localStorage.setItem('access', response.data.access)
      localStorage.setItem('refresh', response.data.refresh)

      const userResponse = await axios.get(`${API}auth/me/`, {
        headers: {
          Authorization: `Bearer ${response.data.access}`,
        },
      })

      setUser(userResponse.data)
      setLoggedIn(true)
      setPassword('')
      setMessage('')
    } catch (error) {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')

      setMessage(
        error.response?.data?.detail ||
        'Login failed. Check your username and password.'
      )
    } finally {
      setLoading(false)
    }
  }
  // Register a new customer
const handleRegister = async (e) => {
  e.preventDefault()
  setMessage('')
  setLoading(true)

  try {
    await axios.post(`${API}auth/register/`, registrationData)

    setUsername(registrationData.username)

    setRegistrationData({
      username: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
    })

    setIsRegistering(false)

    setMessage(
      'Registration successful! Your account is pending admin approval. You can login after approval.'
    )

  } catch (error) {
    const errorData = error.response?.data

    setMessage(
      typeof errorData === 'object'
        ? Object.entries(errorData)
            .map(([field, errors]) =>
              `${field}: ${
                Array.isArray(errors) ? errors.join(', ') : errors
              }`
            )
            .join(' | ')
        : 'Registration failed. Please try again.'
    )

  } finally {
    setLoading(false)
  }
}

const handleRegistrationInput = (e) => {
  const { name, value } = e.target

  setRegistrationData((previous) => ({
    ...previous,
    [name]: value,
  }))
}

  // Search flights - Customer
  const searchFlights = async (e) => {
    e.preventDefault()
    setMessage('')
    setFlights([])
    setLoading(true)

    try {
      const response = await axios.get(`${API}flights/search/`, {
        headers: authHeaders(),
        params: { source, destination, date },
      })

      setFlights(response.data)

      if (response.data.length === 0) {
        setMessage('No flights found. Try another search.')
      }
    } catch (error) {
      setMessage('Unable to search flights. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // My bookings - Customer
 const fetchMyBookings = async () => {
  setMessage('')
  setLoading(true)

  try {
    const response = await axios.get(
      `${API}bookings/my-bookings/`,
      { headers: authHeaders() }
    )

    setMyBookings(response.data)
  } catch (error) {
    setMessage('Unable to load your bookings.')
  } finally {
    setLoading(false)
  }
}

// Add this below fetchMyBookings

const handleCancelBooking = async (bookingId) => {
  const confirmCancel = window.confirm(
    'Are you sure you want to cancel this booking?'
  )

  if (!confirmCancel) return

  try {
    const response = await axios.post(
      `${API}bookings/${bookingId}/cancel/`,
      {},
      { headers: authHeaders() }
    )

    alert(response.data.message)

    fetchMyBookings()
    fetchFlights()
  } catch (error) {
    alert(
      error.response?.data?.message ||
      'Unable to cancel booking.'
    )
  }
}
  // Book a flight - Customer
  const bookFlight = async (flightId) => {
    try {
      const response = await axios.post(
        `${API}bookings/`,
        { flight: flightId, seats: 1 },
        { headers: authHeaders() }
      )

      alert(
        `Booking successful! Reference: ${response.data.booking_reference}`
      )

      setFlights([])
      setMessage('Booking successful! Search again to refresh seats.')
    } catch (error) {
      alert(
        error.response?.data?.detail ||
        'Booking failed. Please try again.'
      )
    }
  }

  // Pending users - Admin
  const fetchPendingUsers = async () => {
    setActiveAdminSection('pendingUsers')
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.get(
        `${API}admin/users/pending/`,
        { headers: authHeaders() }
      )

      setPendingUsers(response.data)
    } catch (error) {
      setMessage('Unable to load pending users.')
    } finally {
      setLoading(false)
    }
  }

  // Approve or reject users - Admin
  const updateUserStatus = async (userId, action) => {
    try {
      await axios.post(
        `${API}admin/users/${userId}/${action}/`,
        {},
        { headers: authHeaders() }
      )

      setMessage(`User ${action}d successfully.`)
      fetchPendingUsers()
    } catch (error) {
      setMessage('Unable to update user status.')
    }
  }

  // Get all flights - Admin
  const fetchAdminFlights = async () => {
    setActiveAdminSection('flights')
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.get(
        `${API}admin/flights/`,
        { headers: authHeaders() }
      )

      setAdminFlights(response.data)
    } catch (error) {
      setMessage('Unable to load flights. Please check admin access.')
    } finally {
      setLoading(false)
    }
  }

  // Get all bookings - Admin
  const fetchAdminBookings = async () => {
    setActiveAdminSection('bookings')
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.get(
        `${API}admin/bookings/`,
        { headers: authHeaders() }
      )

      setAdminBookings(response.data)
    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        'Unable to load all bookings.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Get booking statistics - Admin
  const fetchBookingStatistics = async () => {
    setActiveAdminSection('statistics')
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.get(
        `${API}admin/bookings/statistics/`,
        { headers: authHeaders() }
      )

      setBookingStatistics(response.data)
    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        'Unable to load booking statistics.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Open form for adding a flight
  const openAddFlightForm = () => {
    setActiveAdminSection('flightForm')
    setEditingFlightId(null)
    setFlightForm({ ...emptyFlight })
    setShowFlightForm(true)
    setMessage('')
  }

  // Open form for editing a flight
  const openEditFlightForm = (flight) => {
    setActiveAdminSection('flightForm')
    setEditingFlightId(flight.id)

    setFlightForm({
      flight_number: flight.flight_number || '',
      airline: flight.airline || '',
      source: flight.source || '',
      source_airport: flight.source_airport || '',
      destination: flight.destination || '',
      destination_airport: flight.destination_airport || '',
      departure_time: toDateTimeLocal(flight.departure_time),
      arrival_time: toDateTimeLocal(flight.arrival_time),
      price: flight.price || '',
      total_seats: flight.total_seats ?? '',
      available_seats: flight.available_seats ?? '',
      status: flight.status || 'on_time',
    })

    setShowFlightForm(true)
    setMessage('')
  }

  // Handle flight form input
  const handleFlightInput = (e) => {
    const { name, value } = e.target

    setFlightForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Add or update flight - Admin
  const saveFlight = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const flightData = {
      ...flightForm,
      price: Number(flightForm.price),
      total_seats: Number(flightForm.total_seats),
      available_seats: Number(flightForm.available_seats),
      departure_time: new Date(
        flightForm.departure_time
      ).toISOString(),
      arrival_time: new Date(
        flightForm.arrival_time
      ).toISOString(),
    }

    try {
      if (editingFlightId) {
        await axios.patch(
          `${API}admin/flights/${editingFlightId}/update/`,
          flightData,
          { headers: authHeaders() }
        )

        setMessage('Flight updated successfully.')
      } else {
        await axios.post(
          `${API}admin/flights/create/`,
          flightData,
          { headers: authHeaders() }
        )

        setMessage('Flight added successfully.')
      }

      setShowFlightForm(false)
      setEditingFlightId(null)
      setFlightForm({ ...emptyFlight })

      await fetchAdminFlights()
    } catch (error) {
      setMessage(
        JSON.stringify(
          error.response?.data ||
          'Unable to save flight. Please check the details.'
        )
      )
    } finally {
      setLoading(false)
    }
  }

  // Delete flight - Admin
  const deleteFlight = async (flightId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this flight?'
    )

    if (!confirmed) return

    try {
      await axios.delete(
        `${API}admin/flights/${flightId}/delete/`,
        { headers: authHeaders() }
      )

      setMessage('Flight deleted successfully.')
      await fetchAdminFlights()
    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        'Unable to delete flight.'
      )
    }
  }

  // Update flight status - Admin
  const updateFlightStatus = async (flightId, newStatus) => {
    try {
      await axios.put(
        `${API}admin/flights/${flightId}/status/`,
        { status: newStatus },
        { headers: authHeaders() }
      )

      setMessage('Flight status updated successfully.')
      await fetchAdminFlights()
    } catch (error) {
      setMessage(
        error.response?.data?.error ||
        'Unable to update flight status.'
      )
    }
  }

  // Logout
  const logout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')

    setLoggedIn(false)
    setUser(null)
    setFlights([])
    setMyBookings([])
    setPendingUsers([])
    setAdminFlights([])
    setAdminBookings([])
    setBookingStatistics(null)
    setActiveAdminSection('')
    setShowFlightForm(false)
    setEditingFlightId(null)
    setFlightForm({ ...emptyFlight })
    setMessage('')
  }

  // Login page
  if (!loggedIn) {
    return (
      <div className="login-page">
        <nav className="navbar">
          <h2>✈ AirBooking</h2>
          <span>Travel made simple</span>
        </nav>

        <div className="login-container">
          <div className="login-info">
            <h1>Explore the world with us.</h1>
            <p>
              Discover flights and book your next journey with ease.
            </p>
          </div>

                            <div className="login-card">

                    {isRegistering ? (
                      <>
                        <h2>Create Account</h2>
                        <p className="subtitle">
                          Register to start booking flights
                        </p>

                        <form onSubmit={handleRegister}>

                          <label>Username</label>
                          <input
                            name="username"
                            value={registrationData.username}
                            onChange={handleRegistrationInput}
                            required
                          />

                          <label>First Name</label>
                          <input
                            name="first_name"
                            value={registrationData.first_name}
                            onChange={handleRegistrationInput}
                          />

                          <label>Last Name</label>
                          <input
                            name="last_name"
                            value={registrationData.last_name}
                            onChange={handleRegistrationInput}
                          />

                          <label>Email</label>
                          <input
                            type="email"
                            name="email"
                            value={registrationData.email}
                            onChange={handleRegistrationInput}
                            required
                          />

                          <label>Password (minimum 8 characters)</label>
                          <input
                            type="password"
                            name="password"
                            minLength="8"
                            value={registrationData.password}
                            onChange={handleRegistrationInput}
                            required
                          />

                          <button type="submit" disabled={loading}>
                            {loading ? 'Creating Account...' : 'Create Account'}
                          </button>

                        </form>

                        <p className="subtitle">
                          Already have an account?{' '}
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => {
                              setIsRegistering(false)
                              setMessage('')
                            }}
                          >
                            Login
                          </button>
                        </p>
                      </>
                    ) : (
                      <>
                        <h2>Welcome Back!</h2>
                        <p className="subtitle">Login to your account</p>

                        <form onSubmit={handleLogin}>

                          <label>Username</label>
                          <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                          />

                          <label>Password</label>
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />

                          <button type="submit" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'}
                          </button>

                        </form>

                        <p className="subtitle">
                          New here?{' '}
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => {
                              setIsRegistering(true)
                              setMessage('')
                            }}
                          >
                            Create an account
                          </button>
                        </p>
                      </>
                    )}

                    {message && (
                      <p className="login-message">{message}</p>
                    )}

                  </div>
        </div>
      </div>
    )
  }

  // Wait for user details
  if (!user) {
    return (
      <div className="dashboard-content">
        <h2>Loading dashboard...</h2>
      </div>
    )
  }

  // Admin Dashboard
  if (user.is_staff) {
    return (
      <div className="dashboard">
        <nav className="navbar">
          <h2>✈ AirBooking Admin</h2>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </nav>

        <main className="dashboard-content">
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user.username}</p>

          <div className="admin-actions">
            <button onClick={fetchPendingUsers}>
              Pending Users
            </button>

            <button onClick={fetchAdminFlights}>
              View All Flights
            </button>

            <button onClick={openAddFlightForm}>
              + Add New Flight
            </button>

            <button onClick={fetchAdminBookings}>
              All Bookings
            </button>

            <button onClick={fetchBookingStatistics}>
              Booking Statistics
            </button>
          </div>

          {message && (
            <p className="login-message">{message}</p>
          )}

          {/* Add / Edit Flight Form */}
          {activeAdminSection === 'flightForm' && showFlightForm && (
            <section className="flight-list">
              <h2>
                {editingFlightId ? 'Edit Flight' : 'Add New Flight'}
              </h2>

              <form className="flight-form" onSubmit={saveFlight}>
                <div className="flight-form-grid">
                  <div>
                    <label>Flight Number</label>
                    <input
                      name="flight_number"
                      value={flightForm.flight_number}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Airline</label>
                    <input
                      name="airline"
                      value={flightForm.airline}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Source City</label>
                    <input
                      name="source"
                      value={flightForm.source}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Source Airport Code</label>
                    <input
                      name="source_airport"
                      value={flightForm.source_airport}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Destination City</label>
                    <input
                      name="destination"
                      value={flightForm.destination}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Destination Airport Code</label>
                    <input
                      name="destination_airport"
                      value={flightForm.destination_airport}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Departure Time</label>
                    <input
                      type="datetime-local"
                      name="departure_time"
                      value={flightForm.departure_time}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Arrival Time</label>
                    <input
                      type="datetime-local"
                      name="arrival_time"
                      value={flightForm.arrival_time}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Ticket Price</label>
                    <input
                      type="number"
                      name="price"
                      min="0"
                      step="0.01"
                      value={flightForm.price}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Total Seats</label>
                    <input
                      type="number"
                      name="total_seats"
                      min="1"
                      value={flightForm.total_seats}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Available Seats</label>
                    <input
                      type="number"
                      name="available_seats"
                      min="0"
                      value={flightForm.available_seats}
                      onChange={handleFlightInput}
                      required
                    />
                  </div>

                  <div>
                    <label>Flight Status</label>
                    <select
                      name="status"
                      value={flightForm.status}
                      onChange={handleFlightInput}
                    >
                      <option value="on_time">On Time</option>
                      <option value="delayed">Delayed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="admin-actions">
                  <button type="submit" disabled={loading}>
                    {loading
                      ? 'Saving...'
                      : editingFlightId
                        ? 'Update Flight'
                        : 'Add Flight'}
                  </button>

                  <button
                    type="button"
                    className="reject-btn"
                    onClick={() => {
                      setShowFlightForm(false)
                      setEditingFlightId(null)
                      setFlightForm({ ...emptyFlight })
                      setActiveAdminSection('')
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Pending User Approvals */}
          {activeAdminSection === 'pendingUsers' && (
          <section className="flight-list">
            <h2>Pending User Approvals</h2>

            {pendingUsers.length === 0 ? (
              <p>
                No pending users found. Click Pending Users to refresh.
              </p>
            ) : (
              pendingUsers.map((pendingUser) => (
                <div className="flight-card" key={pendingUser.id}>
                  <div>
                    <h3>{pendingUser.username}</h3>
                    <p>{pendingUser.email}</p>
                  </div>

                  <button
                    className="approve-btn"
                    onClick={() =>
                      updateUserStatus(pendingUser.id, 'approve')
                    }
                  >
                    Approve
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() =>
                      updateUserStatus(pendingUser.id, 'reject')
                    }
                  >
                    Reject
                  </button>
                </div>
              ))
            )}
          </section>
          )}

          {/* Admin Flight List */}
          {activeAdminSection === 'flights' && (
          <section className="flight-list">
            <h2>Flight Management</h2>

            {adminFlights.length === 0 ? (
              <p>
                Click View All Flights to display available flights.
              </p>
            ) : (
              adminFlights.map((flight) => (
                <div className="flight-card" key={flight.id}>
                  <div>
                    <h3>{flight.flight_number}</h3>
                    <p>{flight.airline}</p>
                  </div>

                  <div>
                    <strong>{flight.source_airport}</strong>
                    <p>{flight.source}</p>
                  </div>

                  <div>
                    <strong>{flight.destination_airport}</strong>
                    <p>{flight.destination}</p>
                  </div>

                  <div>
                    <strong>₹{flight.price}</strong>
                    <p>
                      {flight.available_seats} / {flight.total_seats} seats
                    </p>
                  </div>

                  <div>
                    <label>Flight Status</label>
                    <select
                      value={flight.status}
                      onChange={(e) =>
                        updateFlightStatus(flight.id, e.target.value)
                      }
                    >
                      <option value="on_time">On Time</option>
                      <option value="delayed">Delayed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <button
                    onClick={() => openEditFlightForm(flight)}
                  >
                    Edit
                  </button>

                  <button
                    className="reject-btn"
                    onClick={() => deleteFlight(flight.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </section>
          )}

          {/* Admin Booking Statistics */}
          {activeAdminSection === 'statistics' && (
          <section className="admin-booking-section">
            <h2>Booking Statistics</h2>

            {!bookingStatistics ? (
              <p>Click Booking Statistics to view the summary.</p>
            ) : (
              <div className="stats-grid">
                <div className="stat-card">
                  <span>Total Bookings</span>
                  <strong>{bookingStatistics.total_bookings}</strong>
                </div>

                <div className="stat-card">
                  <span>Confirmed Bookings</span>
                  <strong>{bookingStatistics.confirmed_bookings}</strong>
                </div>

                <div className="stat-card">
                  <span>Cancelled Bookings</span>
                  <strong>{bookingStatistics.cancelled_bookings}</strong>
                </div>

                <div className="stat-card">
                  <span>Paid Bookings</span>
                  <strong>{bookingStatistics.paid_bookings}</strong>
                </div>

                <div className="stat-card revenue-card">
                  <span>Total Revenue</span>
                  <strong>₹{bookingStatistics.total_revenue}</strong>
                </div>
              </div>
            )}
          </section>
          )}

          {/* All Bookings - Admin */}
          {activeAdminSection === 'bookings' && (
          <section className="flight-list admin-booking-section">
            <h2>All Customer Bookings</h2>

            {adminBookings.length === 0 ? (
              <p>Click All Bookings to display customer bookings.</p>
            ) : (
              adminBookings.map((booking) => (
                <div className="flight-card admin-booking-card" key={booking.id}>
                  <div>
                    <h3>Booking #{booking.id}</h3>
                    <p>{booking.booking_reference}</p>
                  </div>

                  <div>
                    <p>Customer: {booking.username}</p>
                    <p>Email: {booking.email}</p>
                    <strong>Flight ID</strong>
                    <p>{booking.flight}</p>
                  </div>

                  <div>
                    <strong>Seats</strong>
                    <p>{booking.seats}</p>
                  </div>

                  <div>
                    <strong>Total Price</strong>
                    <p>₹{booking.total_price}</p>
                  </div>

                  <div>
                    <strong>Payment</strong>
                    <p>{booking.payment_status}</p>
                  </div>

                  <div>
                    <strong>Booking Status</strong>
                    <p>{booking.booking_status}</p>
                  </div>

                  <div>
                    <strong>Booked On</strong>
                    <p>
                      {new Date(booking.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>
          )}
        </main>
      </div>
    )
  }

  // Customer Dashboard
  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2>✈ AirBooking</h2>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </nav>

      <main className="dashboard-content">
        <h1>Find Your Next Flight</h1>
        <p>Welcome, {user.username}</p>

        <button onClick={fetchMyBookings}>
          My Bookings
        </button>

        <p className="subtitle">
          Search and explore available flights.
        </p>

        <form className="search-form" onSubmit={searchFlights}>
          <div>
            <label>From (Airport Code)</label>
            <input
              placeholder="Example: TRV"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
            />
          </div>

          <div>
            <label>To (Airport Code)</label>
            <input
              placeholder="Example: COK"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Departure Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search Flights'}
          </button>
        </form>

        {message && (
          <p className="login-message">{message}</p>
        )}

        <div className="flight-list">
          {flights.map((flight) => (
            <div className="flight-card" key={flight.id}>
              <div>
                <h3>{flight.airline}</h3>
                <p>{flight.flight_number}</p>
              </div>

              <div>
                <strong>{flight.source_airport}</strong>
                <p>{flight.source}</p>
              </div>

              <div>
                <strong>{flight.destination_airport}</strong>
                <p>{flight.destination}</p>
              </div>

              <div>
                <strong>₹{flight.price}</strong>
                <p>{flight.status}</p>
              </div>

              <div>
                <p>{flight.available_seats} seats available</p>
              </div>

              <button
                disabled={flight.available_seats < 1}
                onClick={() => bookFlight(flight.id)}
              >
                Book Now
              </button>
            </div>
          ))}
        </div>

        <div className="flight-list">
          <h2>My Bookings</h2>

          
          {myBookings.map((booking) => (
            <div className="flight-card" key={booking.id}>
              <div>
                <h3>Booking Reference</h3>
                <p>{booking.booking_reference}</p>
              </div>

              <div>
                <strong>Flight ID</strong>
                <p>{booking.flight}</p>
              </div>

              <div>
                <strong>Seats</strong>
                <p>{booking.seats}</p>
              </div>

              <div>
                <strong>Total Price</strong>
                <p>₹{booking.total_price}</p>
              </div>

              <div>
                <strong>Payment</strong>
                <p>{booking.payment_status}</p>
              </div>

              <div>
                <strong>Status</strong>
                <p>{booking.booking_status}</p>
              </div>

              {booking.booking_status === 'confirmed' && (
                <button
                  className="cancel-button"
                  onClick={() => handleCancelBooking(booking.id)}
                >
                  Cancel Booking
                </button>
              )}

              {booking.booking_status === 'cancelled' && (
                <p className="cancelled-label">Booking Cancelled</p>
              )}
            </div>
          ))}

          {myBookings.length === 0 && (
            <p>Click My Bookings to view your bookings.</p>
          )}
                  </div>
                </main>
              </div>
            )
          }

export default App
