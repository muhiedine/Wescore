import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const EMPTY = { email: '', password: '' };

function Login({ API, setUser }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await axios.post(API + '/api/login', form);
      localStorage.setItem('wescore-token', res.data.token);
      setUser(res.data.user);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not connect. Please try again.');
    }
    setBusy(false);
  }

  return <section className="section section-light">
    <div className="contact-form-card account-box">
      <p className="section-kicker">WESCORE / ACCOUNT</p>
      <h2>Sign in</h2>
      {window.location.search === '?created=1' && <p>Account created. Sign in to continue.</p>}
      <form onSubmit={handleSubmit}>
        
        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" required maxLength="190" value={form.email} onChange={handleChange} />
        <label htmlFor="password">Password</label>
        <input type="password" id="password" name="password" required maxLength="128"
          autoComplete="current-password" value={form.password} onChange={handleChange} />
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="button button-green">Sign in</button>
      </form>
      <Link className="text-link" to="/signup">Create an account</Link>
    </div>
  </section>;
}
export default Login;
