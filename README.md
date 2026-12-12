# 🚖 NEXADRIVE — Move Together. Save Together.

### Smart Shared Auto-Rickshaw Rides | HackOdisha 6.0

**NEXADRIVE** is a smart shared auto-rickshaw ride platform designed to make everyday commuting more affordable, convenient, and safer. It connects passengers travelling to the same or nearby destinations, allowing them to share an auto-rickshaw and split the fare intelligently.

Whether you're travelling from Tatanagar Railway Station to NIT Jamshedpur or commuting across the city, NEXADRIVE helps you find compatible co-passengers, reduce travel expenses, and enjoy a more connected commuting experience.

> **Move Together. Save Together.**

---

## 🌟 The Problem

Daily commuting through auto-rickshaws can become expensive, especially for students and regular travellers. Many passengers travel along similar routes but end up booking separate rides and paying the full fare individually.

Additionally, passengers may face concerns regarding ride safety, finding trustworthy co-passengers, and coordinating shared journeys.

## 💡 Our Solution

NEXADRIVE introduces an intelligent shared auto-rickshaw pooling experience that brings passengers travelling in similar directions together.

Our platform focuses on three major goals:

- **Affordability:** Share ride expenses instead of paying the entire fare individually.
- **Convenience:** Discover nearby passengers and join compatible ride groups.
- **Safety:** Provide women-first preferences and integrated ride-safety features.

---

## ✨ Key Features

### 1. 🔍 Find a Pool
Discover passengers travelling towards the same or nearby destinations.

- Find nearby passengers and available groups.
- Filter rides by destination and departure time.
- Set preferred pickup distance.
- Explore women-only ride groups.
- Choose a preference for a female driver.

### 2. 👥 Smart Group Matching & Fare Splitting

Connect with compatible passengers and share the cost of a journey.

- Join or leave an existing ride group.
- Confirm your participation in a group.
- View estimated individual ride contributions.
- Share the fare using a distance-based distribution model.

**Our Fare-Splitting Model:**

The total fare is distributed using:
- 60% of the fare is divided equally among passengers.
- 40% of the fare is distributed according to the distance travelled by each passenger.

**Example:**

For a ride costing ₹240, four passengers travelling similar distances can pay approximately ₹60 each instead of paying ₹240 individually.

### 3. 🛡️ Women-First Safety Features

Passenger safety is an important part of NEXADRIVE.

- Women-only co-passenger preferences.
- Female driver preference.
- Ride verification PIN.
- Trusted emergency contacts.
- Trip-sharing functionality.
- Incident reporting.
- Simulated SOS emergency feature.

### 4. 🚗 Ride Booking & Live Tracking

Experience the complete shared-ride journey.

- Booking confirmation screen.
- Ride details and passenger information.
- Live-ride tracking interface.
- Map-based ride visualization.
- Ride status and journey information.

### 5. 👤 Personal Profile & Ride History

A personalized dashboard that helps passengers manage their commuting experience.

- View profile information.
- Check previous ride history.
- Track estimated money saved.
- Manage ride preferences.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive UI |
| JavaScript | Application logic |
| React | Component-based user interface |
| Tailwind CSS | Utility-first styling |
| Babel | JSX transformation in the browser |
| Node.js | Backend runtime |
| Express.js | Web server and REST API |
| CORS | Cross-origin resource sharing |
| Vercel | Deployment platform |

**Frontend:** React, HTML, CSS, JavaScript and Tailwind CSS, loaded through CDNs.

**Backend:** Node.js and Express.js with a demonstration REST API.

---

## 🏗️ Project Structure

```text
nexadrive/
│
├── index.html       # Main application entry point
│
├── style.css        # Custom styling and animations
│
├── script.js        # Complete React application
│
├── server.js        # Express server and demo REST API
│
├── vercel.json      # Vercel deployment configuration
│
├── package.json     # Dependencies and project scripts
│
├── .gitignore       # Git ignored files configuration
│
└── README.md        # Project documentation
```

### Application Architecture

- **index.html:** Loads React, Tailwind CSS and Babel through CDNs and connects the application files.
- **style.css:** Contains custom visual styling, page colours, typography, animations and focus outlines.
- **script.js:** Implements the React-based application, including the landing page, dashboard, pooling, matching, preferences, booking, live ride, safety centre and profile.
- **server.js:** Runs the Express server, serves the application and provides a demonstration REST API using in-memory data.
- **vercel.json:** Configures deployment on Vercel.
- **package.json:** Defines project dependencies and the application start script.

---

## ⚙️ Installation & Setup

Follow these steps to run NEXADRIVE locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- Git (optional, for cloning the repository)

### Step 1: Clone the Repository

```bash
git clone https://github.com/aditeecodes/sharedautomobile
```

### Step 2: Navigate to the Project Directory

```bash
cd nexadrive
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Application

```bash
npm start
```

### Step 5: Open the Website

Open the local URL displayed by the server in your browser.

---

## 🌐 Deployment

NEXADRIVE is configured for deployment using **Vercel**.

The `vercel.json` configuration allows the Express application to run through Vercel's serverless deployment setup.

**Live Demo:** https://sharedautomobile.vercel.app/

**GitHub Repository:** https://github.com/aditeecodes/sharedautomobile

---

## 🔮 Future Scope

NEXADRIVE has the potential to evolve into a complete urban mobility platform.

Future improvements may include:

- AI-powered passenger matching based on routes, timing and preferences.
- Real-time GPS tracking and location sharing.
- Integration with digital payment gateways.
- Verified driver and passenger profiles.
- Real-time notifications and ride updates.
- Database integration for persistent user and ride information.
- Integration with mapping and navigation services.
- Automated emergency response and safety monitoring.

---

## ⚠️ Project Status

NEXADRIVE is currently a hackathon demonstration project.

Some functionalities, including the backend's in-memory data handling, map-based tracking visualization and simulated SOS functionality, are designed for demonstration purposes.

The current implementation does not represent a fully operational commercial ride-booking or emergency-response service.

---

## 🏆 Hackathon

**Built for HackOdisha 6.0**

NEXADRIVE aims to make everyday commuting more economical, accessible and safer by bringing people travelling in similar directions together.

We believe that shared mobility can reduce individual commuting costs while encouraging smarter and more connected transportation.

### 👨‍💻 Team

**Team Name:** Infinite Loop

**Team Members:**
- Aditi
- Isha 
- Taneesha
- Sneha

---

<p align="center">

### 🚖 NEXADRIVE

**Move Together. Save Together.**

*Making every journey smarter, more affordable and safer.*

**Built with ❤️ for HackOdisha 6.0**

</p>
