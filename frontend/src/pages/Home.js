import React from 'react';
import { Link } from 'react-router-dom';
import MatchCard from '../components/MatchCard';
function Home({ MatchesList, TeamsList }) {
  const upcoming = MatchesList.filter(match => match.status === 'Scheduled');
  const featured = upcoming.filter((match, index) => index < 3);
  const board = MatchesList.find(match => match.status === 'Live') || MatchesList[0];
  return <div>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line"></span> FOOTBALL. ALL IN ONE PLACE.</p>
            <h2>THE GAME.<br /><span>YOUR WAY.</span></h2>
            <p className="hero-description">Follow the fixtures, explore the clubs, and save the matchups that matter. A cleaner way to experience football.</p>
            <div className="hero-actions">
              <Link className="button button-lime" to="/matches">Explore matches <span>↗</span></Link>
              <Link className="button button-outline" to="/teams">Discover teams</Link>
            </div>
            <p className="demo-note">Academic demo · All match information is fictional</p>
          </div>
          <div className="hero-panel">
            <div className="panel-heading"><p>THE MATCHDAY BOARD</p><p className="panel-label">DEMO / 2026</p></div>
            <div className="pitch-graphic"><div className="pitch-line"></div><div className="pitch-circle"></div><div className="pitch-area left"></div><div className="pitch-area right"></div></div>
            {board ? <><div className="hero-score">
              <div><p className="score-code">{board.homeCode}</p><h3>{board.home}</h3></div>
              <div className="score-center"><p>{board.status !== 'Scheduled' ? board.homeScore + ' : ' + board.awayScore : 'VS'}</p><span>{board.status === 'Finished' ? 'FULL TIME' : board.status === 'Live' ? 'LIVE' : board.time}</span></div>
              <div className="away"><p className="score-code">{board.awayCode}</p><h3>{board.away}</h3></div>
            </div>
            <div className="panel-bottom"><span>{board.competition}</span><span>{board.date}</span></div></> : <p>No fixtures available.</p>}
          </div>
        </div>
        <div className="container hero-stats">
          <div><strong>{MatchesList.length}</strong><span>Sample fixtures</span></div>
          <div><strong>{TeamsList.length}</strong><span>Fictional clubs</span></div>
          <div><strong>10</strong><span>Website pages</span></div>
          <div><strong>01</strong><span>Football destination</span></div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="section-heading"><div><p className="section-kicker">01 / THE FIXTURES</p><h2>What's coming <em>up</em></h2></div><Link className="text-link" to="/matches">All fixtures ↗</Link></div>
          <div className="card-grid three">{featured.map(match => <MatchCard key={match.id} match={match} />)}</div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container split-feature">
          <div><p className="section-kicker light-kicker">02 / BUILT FOR SUPPORTERS</p><h2>KEEP YOUR EYE<br /><span>ON THE BALL.</span></h2><p>From Fixtures To Standings, WeScore Got You Covered.</p><Link className="button button-lime" to="/features">See the features <span>↗</span></Link></div>
          <div className="info-tiles">
            <div><span>01</span><h3>Find the fixture</h3><p>Filter or search the match schedule.</p></div>
            <div><span>02</span><h3>Know your team</h3><p>Browse sample clubs and recorded results.</p></div>
            <div><span>03</span><h3>Save favourites</h3><p>Keep selected matches in this browser.</p></div>
          </div>
        </div>
      </section>
    </div>;
}
export default Home;
