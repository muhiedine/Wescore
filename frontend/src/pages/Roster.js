import React, { useState } from 'react';
import axios from 'axios';

const TEAM = { code: '', name: '', city: '' };
const MATCH = {
  homeTeamId: '', awayTeamId: '', competition: 'Premier Division',
  match_date: '', match_time: '', venue: '', status: 'Scheduled',
  home_score: 0, away_score: 0
};

function Roster(props) {
  const [clubs, setClubs] = useState(true);
  return <section className="section section-light">
    <div className="container roster">
      <p className="section-kicker">WESCORE / ROSTERS</p>
      <button className="button button-green" onClick={() => setClubs(true)}>Teams</button>{' '}
      <button className="button button-green" onClick={() => setClubs(false)}>Matches</button>
      <Records key={String(clubs) + props.user?.id} clubs={clubs} {...props} />
    </div>
  </section>;
}

function Records({ API, teams, matches, clubs, user, reload }) {
  const admin = user?.role === 'admin';
  const EMPTY = clubs ? TEAM : MATCH;
  const title = clubs ? 'Team' : 'Match';
  const url = API + (clubs ? '/api/teams' : '/api/matches');
  const rows = clubs ? teams : matches;
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  function authorization() {
    return { headers: { Authorization: 'Bearer ' + localStorage.getItem('wescore-token') } };
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openForm(item) {
    const values = { ...EMPTY };
    if (item) {
      Object.keys(EMPTY).forEach(key => { values[key] = item[key]; });
    }
    setForm(values);
    setEditingId(item ? item.id : null);
    setDeleteId(null);
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (editingId) await axios.put(url + '/' + editingId, form, authorization());
      else await axios.post(url, form, authorization());
      setShowForm(false);
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed. Check your connection and try again.');
    }
    setBusy(false);
  }

  async function handleDelete(id) {
    setBusy(true);
    setError('');
    try {
      await axios.delete(url + '/' + id, authorization());
      if (editingId === id) setShowForm(false);
      await reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed. Check your connection and try again.');
    }
    setDeleteId(null);
    setBusy(false);
  }

  return <div>
    <h2>{title} roster</h2>
    <div className="table-scroll">
      <table width="80%" border="2">
        <thead><tr>
          {clubs ? <><th>Code</th><th>Name</th><th>City</th></> : <>
            <th>Home</th><th>Away</th><th>Competition</th><th>Date</th>
            <th>Time</th><th>Venue</th><th>Status</th><th>Score</th>
          </>}
          {admin && <th>Actions</th>}
        </tr></thead>
        <tbody>
          {rows.map(item => <tr key={item.id}>
            {clubs ? <><td>{item.code}</td><td>{item.name}</td><td>{item.city}</td></> : <>
              <td>{item.homeTeamName}</td><td>{item.awayTeamName}</td>
              <td>{item.competition}</td><td>{item.match_date}</td>
              <td>{item.match_time.slice(0, 5)}</td><td>{item.venue}</td>
              <td>{item.status}</td>
              <td>{item.status === 'Scheduled' ? '—' : item.home_score + ' : ' + item.away_score}</td>
            </>}
            {admin && <td>
              {deleteId === item.id ? <>
                <button disabled={busy} onClick={() => handleDelete(item.id)}>Confirm delete</button>
                <button onClick={() => setDeleteId(null)}>Cancel</button>
              </> : <>
                <button disabled={busy} onClick={() => openForm(item)}>Edit</button>
                <button disabled={busy} onClick={() => setDeleteId(item.id)}>Delete</button>
              </>}
            </td>}
          </tr>)}
        </tbody>
      </table>
    </div>
    {!rows.length && <p>No records yet.</p>}
    {error && <p role="alert">{error}</p>}
    {admin && <button disabled={busy} onClick={() => {
      if (showForm) {
        setShowForm(false);
        setError('');
      } else openForm(null);
    }}>{showForm ? 'Cancel' : 'Add ' + title}</button>}
    {admin && showForm && <form onSubmit={handleSubmit}>
      {clubs ? <>
        <label>Code <input name="code" required minLength="2" maxLength="8" value={form.code} onChange={handleChange} /></label>
        <label>Name <input name="name" required maxLength="80" value={form.name} onChange={handleChange} /></label>
        <label>City <input name="city" required maxLength="80" value={form.city} onChange={handleChange} /></label>
      </> : <>
        {['homeTeamId','awayTeamId'].map(side => <label key={side}>
          {side === 'homeTeamId' ? 'Home ' : 'Away '}
          <select required name={side} value={form[side]} onChange={handleChange}>
            <option value="">Choose a team</option>
            {teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
          </select>
        </label>)}
        <label>Competition <input name="competition" required maxLength="80" value={form.competition} onChange={handleChange} /></label>
        <label>Date <input name="match_date" type="date" required value={form.match_date} onChange={handleChange} /></label>
        <label>Time <input name="match_time" type="time" required value={form.match_time} onChange={handleChange} /></label>
        <label>Venue <input name="venue" required maxLength="100" value={form.venue} onChange={handleChange} /></label>
        <label>Status <select name="status" value={form.status} onChange={handleChange}>
          <option>Scheduled</option><option>Live</option><option>Finished</option>
        </select></label>
        <label>Home score <input name="home_score" type="number" required min="0" value={form.home_score} onChange={handleChange} /></label>
        <label>Away score <input name="away_score" type="number" required min="0" value={form.away_score} onChange={handleChange} /></label>
      </>}
      <button disabled={busy}>{editingId ? 'Update ' : 'Save '}{title}</button>
    </form>}
  </div>;
}

export default Roster;
