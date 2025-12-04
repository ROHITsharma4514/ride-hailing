# 🚗 Uber Clone - Full Stack Application

A full-stack ride-hailing application built with React, Node.js, Express, MongoDB, and Socket.io. This project replicates core Uber functionality including real-time ride requests, captain notifications, and ride tracking.

## 🌟 Features

### 👤 User Features
- **User Authentication**: Secure signup/login with JWT tokens
- **Location Search**: Address autocomplete with suggestions
- **Fare Calculation**: Dynamic pricing based on vehicle type and distance
- **Vehicle Selection**: Choose from Car, Auto, or Moto
- **Real-time Updates**: Live ride status via Socket.io
- **Ride Booking**: Complete ride flow from request to completion
- **Ride Tracking**: Track your ride in real-time

### 🚕 Captain Features
- **Captain Authentication**: Separate login for drivers with vehicle details
- **Real-time Notifications**: Instant ride request alerts via Socket.io
- **Accept/Reject Rides**: Captain can choose which rides to accept
- **Location Sharing**: Automatic location updates every 10 seconds
- **OTP Verification**: Secure ride start with OTP system
- **Ride Management**: Start and end rides with proper validation
- **Dashboard**: View ride details and earnings

### 🔧 Technical Features
- **Socket.io Integration**: Real-time bidirectional communication
- **JWT Authentication**: Secure token-based auth for users and captains
- **MongoDB Database**: Persistent data storage
- **Protected Routes**: Route guards for authenticated access
- **Fallback Systems**: App works even without Google Maps API
- **Error Handling**: Comprehensive error handling with user feedback
- **Responsive Design**: Mobile-first design with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication
- **Tailwind CSS** - Styling
- **GSAP** - Animations
- **Remix Icon** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
uber-video/
├── Backend/
│   ├── controllers/        # Route controllers
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── middlewares/       # Auth & validation
│   ├── db/                # Database connection
│   ├── socket.js          # Socket.io configuration
│   ├── app.js             # Express app
│   └── server.js          # Server entry point
│
└── frontend/
    ├── src/
    │   ├── components/    # React components
    │   ├── context/       # Context providers
    │   ├── pages/         # Page components
    │   ├── App.jsx        # Main app component
    │   └── main.jsx       # Entry point
    └── public/            # Static assets
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/ankurdotio/uber-video.git
cd uber-video
```

2. **Setup Backend**
```bash
cd Backend
npm install
```

3. **Configure Environment Variables**

Create a `.env` file in the `Backend` directory:

```env
# Database Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/uber-clone-db

# Server Port
PORT=5000

# JWT Secret
JWT_SECRET=your-secret-key-here

# Google Maps API (Optional - app works without it using fallbacks)
GOOGLE_MAPS_API=your-google-maps-api-key
```

4. **Setup Frontend**
```bash
cd ../frontend
npm install
```

5. **Configure Frontend Environment**

Create a `.env` file in the `frontend` directory:

```env
VITE_BASE_URL=http://localhost:5000
```

### Running the Application

1. **Start MongoDB**
```bash
# Make sure MongoDB is running on localhost:27017
mongod
```

2. **Start Backend Server**
```bash
cd Backend
node server.js
# Or use nodemon for development
npx nodemon server.js
```

3. **Start Frontend Development Server**
```bash
cd frontend
npm run dev
```

4. **Access the Application**
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## 📱 Usage Guide

### For Users

1. **Register/Login**
   - Go to `http://localhost:5173`
   - Click "Continue" → "Create new Account"
   - Fill in your details (firstname, lastname, email, password)
   - Login with your credentials

2. **Book a Ride**
   - Enter pickup location
   - Enter destination
   - Click "Find Trip"
   - Select vehicle type (Car/Auto/Moto)
   - Confirm ride
   - Wait for captain to accept

3. **Track Ride**
   - View captain details after acceptance
   - See OTP for ride verification
   - Track ride status in real-time

### For Captains

1. **Register/Login**
   - Go to `http://localhost:5173/captain-login`
   - Register with vehicle details (color, plate, capacity, type)
   - Login with credentials

2. **Accept Rides**
   - Dashboard shows available status
   - Location updates automatically
   - Receive ride notifications via popup
   - Click "Accept" or "Ignore"

3. **Complete Rides**
   - Enter user's OTP to start ride
   - Click "End Ride" when completed

## 🔑 API Endpoints

### User Routes
- `POST /users/register` - Register new user
- `POST /users/login` - User login
- `GET /users/profile` - Get user profile (Protected)
- `GET /users/logout` - Logout user (Protected)

### Captain Routes
- `POST /captains/register` - Register new captain
- `POST /captains/login` - Captain login
- `GET /captains/profile` - Get captain profile (Protected)
- `GET /captains/logout` - Logout captain (Protected)

### Ride Routes
- `POST /rides/create` - Create new ride (User - Protected)
- `GET /rides/get-fare` - Calculate fare (User - Protected)
- `POST /rides/confirm` - Confirm ride (Captain - Protected)
- `POST /rides/reject` - Reject ride (Captain - Protected)
- `GET /rides/start-ride` - Start ride with OTP (Captain - Protected)
- `POST /rides/end-ride` - End ride (Captain - Protected)

### Map Routes
- `GET /maps/get-coordinates` - Get coordinates from address
- `GET /maps/get-distance-time` - Get distance and time
- `GET /maps/get-suggestions` - Get address suggestions

## 🔄 Socket Events

### Client → Server
- `join` - Join socket room (user/captain)
- `update-location-captain` - Update captain location

### Server → Client
- `new-ride` - New ride request for captain
- `ride-confirmed` - Ride accepted by captain
- `ride-started` - Ride started
- `ride-ended` - Ride completed

## 💰 Fare Calculation

### Rate Structure

| Vehicle | Base Fare | Per KM | Per Minute |
|---------|-----------|--------|------------|
| Auto    | ₹30       | ₹10    | ₹2         |
| Car     | ₹50       | ₹15    | ₹3         |
| Moto    | ₹20       | ₹8     | ₹1.5       |

**Formula**: `Base Fare + (Distance × Per KM Rate) + (Duration × Per Minute Rate)`

### Fallback Fares (when Maps API unavailable)
- Auto: ₹110 (5km, 15min estimate)
- Car: ₹170 (5km, 15min estimate)
- Moto: ₹83 (5km, 15min estimate)

## 🌐 Google Maps API Setup (Optional)

The app works without Google Maps API using fallback systems, but for full functionality:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable these APIs:
   - Maps JavaScript API
   - Geocoding API
   - Directions API
   - Distance Matrix API
   - Places API
4. Create credentials → API Key
5. Add the key to `Backend/.env`

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt for password encryption
- **Token Blacklisting**: Logout invalidates tokens
- **Protected Routes**: Middleware guards for authenticated routes
- **Input Validation**: Express validator for request validation
- **CORS**: Configured cross-origin resource sharing

## 🔄 Fallback Systems

When Google Maps API is unavailable, the app uses intelligent fallbacks:

1. **Address Suggestions**: Returns predefined location suggestions
2. **Fare Calculation**: Uses estimated distance/time
3. **Captain Matching**: Sends rides to all online captains instead of radius-based

## 🐛 Known Issues & Limitations

- Google Maps API required for accurate location services
- Real-time tracking requires browser location permission
- Socket connections may need reconnection on network change

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Ankur**
- GitHub: [@ankurdotio](https://github.com/ankurdotio)

## 🙏 Acknowledgments

- Inspired by Uber's ride-hailing system
- Built with modern web technologies
- Socket.io for real-time features
- MongoDB for data persistence

## 📞 Support

For support, email your-email@example.com or create an issue in the repository.

---

**Note**: This is a learning project and not intended for production use without proper security audits and additional features.
