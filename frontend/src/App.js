import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Matches from './pages/Matches';
import Teams from './pages/Teams';
import Standings from './pages/Standings';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Roster from './pages/Roster';
import './App.css';

const API = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'development' ? "http://localhost:5000" : "");
const pending = <p role="status">Preview only. League data and accounts will be available once the server is connected.</p>;

function App() {
  const [user, setUser] = useState(null);
  const [teams, setTeams] = useState([]);
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const clubs = await axios.get(API + '/api/teams');
      const fixtures = await axios.get(API + '/api/matches');
      setTeams(clubs.data);
      setMatches(fixtures.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not refresh the league. Check the server and try again.');
    }
  }

  function clearLogin() {
    localStorage.removeItem('wescore-token');
    setUser(null);
  }

  async function signOut() {
    const token = localStorage.getItem('wescore-token');
    clearLogin();
    try {
      await axios.post(API + '/api/logout', {}, { headers: { Authorization: 'Bearer ' + token } });
    } catch {
      setError('Signed out on this device. The server could not confirm session removal.');
    }
  }

  useEffect(() => {
    if (!API) return;
    load();
    const token = localStorage.getItem('wescore-token');
    if (token) {
      axios.get(API + '/api/me', { headers: { Authorization: 'Bearer ' + token } })
        .then(res => setUser(res.data))
        .catch(err => {
          if (err.response?.status === 401) clearLogin();
          else setError('Unable to check your login. Please reload when connected.');
        });
    }
  }, []);

  const cards = matches.map(match => ({
    ...match,
    home: match.homeTeamName,
    away: match.awayTeamName,
    homeCode: teams.find(team => team.id === match.homeTeamId)?.code,
    awayCode: teams.find(team => team.id === match.awayTeamId)?.code,
    date: match.match_date,
    time: match.match_time.slice(0, 5),
    homeScore: match.home_score,
    awayScore: match.away_score
  }));

  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      <div className="app-layout">
        <NavBar user={user} signOut={signOut} />
        <main>
          {!API && pending}
          {error && <p role="alert">{error} <button onClick={load}>Retry</button></p>}
          <Routes>
            <Route path="/" element={<Home MatchesList={cards} TeamsList={teams} />} />
            <Route path="/about" element={<About />} />
            <Route path="/features" element={<Features />} />
            <Route path="/matches" element={<Matches MatchesList={cards} />} />
            <Route path="/teams" element={<Teams TeamsList={teams} />} />
            <Route path="/standings" element={<Standings teams={teams} matches={matches} />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={API && <Login API={API} setUser={setUser} />} />
            <Route path="/signup" element={API && <Signup API={API} />} />
            <Route path="/account" element={API && <Roster API={API} teams={teams} matches={matches}
              user={user} reload={load} />} />
            <Route path="*" element={<Home MatchesList={cards} TeamsList={teams} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
export default App;
