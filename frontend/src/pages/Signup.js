import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const EMPTY = { name: '', email: '', password: '' };

function Signup({ API }) {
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
      await axios.post(API + '/api/signup', form);
      navigate('/login?created=1');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not connect. Please try again.');
    }
    setBusy(false);
  }

  return <section className="section section-light">
    <div className="contact-form-card account-box">
      <p className="section-kicker">WESCORE / ACCOUNT</p>
      <h2>Create an account</h2>
      
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required maxLength="80" value={form.name} onChange={handleChange} />
        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" required maxLength="190" value={form.email} onChange={handleChange} />
        <label htmlFor="password">Password (8–128 characters)</label>
        <input type="password" id="password" name="password" required minLength="8" maxLength="128"
          autoComplete="new-password" value={form.password} onChange={handleChange} />
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="button button-green">Sign up</button>
      </form>
      <Link className="text-link" to="/login">Already registered? Sign in</Link>
    </div>
  </section>;
}
export default Signup;
