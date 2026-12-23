import React, { useState } from 'react';

// Frozen Phase 1 results. These values never participate in fixture calculations.
const season = [
  {"id": 1, "name": "Northbridge FC", "code": "NBF", "played": 10, "won": 7, "drawn": 2, "lost": 1, "points": 23, "goalsFor": 22, "goalsAgainst": 9, "group": "alpha"},
  {"id": 2, "name": "Harbor City", "code": "HBC", "played": 10, "won": 6, "drawn": 3, "lost": 1, "points": 21, "goalsFor": 20, "goalsAgainst": 11, "group": "beta"},
  {"id": 3, "name": "Riverside United", "code": "RSU", "played": 10, "won": 6, "drawn": 1, "lost": 3, "points": 19, "goalsFor": 18, "goalsAgainst": 13, "group": "gamma"},
  {"id": 4, "name": "Atlas Athletic", "code": "ATA", "played": 10, "won": 5, "drawn": 2, "lost": 3, "points": 17, "goalsFor": 16, "goalsAgainst": 14, "group": "delta"},
  {"id": 5, "name": "Cedar Rovers", "code": "CDR", "played": 10, "won": 4, "drawn": 3, "lost": 3, "points": 15, "goalsFor": 15, "goalsAgainst": 12, "group": "epsilon"},
  {"id": 6, "name": "Summit FC", "code": "SMT", "played": 10, "won": 3, "drawn": 3, "lost": 4, "points": 12, "goalsFor": 13, "goalsAgainst": 16, "group": "zeta"},
  {"id": 7, "name": "Eastport Stars", "code": "EPS", "played": 10, "won": 2, "drawn": 2, "lost": 6, "points": 8, "goalsFor": 10, "goalsAgainst": 20, "group": "eta"},
  {"id": 8, "name": "Valley Wanderers", "code": "VLW", "played": 10, "won": 1, "drawn": 2, "lost": 7, "points": 5, "goalsFor": 8, "goalsAgainst": 27, "group": "theta"}
];

function Standings({ teams, matches }) {
  const [archive, setArchive] = useState(true);
  const results = matches.filter(match =>
    match.status === 'Finished' && match.competition === 'Premier Division'
  );
  const recorded = teams.map(team => {
    const row = { ...team, group: 'alpha', played: 0, won: 0, drawn: 0, lost: 0,
      goalsFor: 0, goalsAgainst: 0, points: 0 };
    results.forEach(match => {
      const home = match.homeTeamId === team.id;
      if (!home && match.awayTeamId !== team.id) return;
      const scored = home ? match.home_score : match.away_score;
      const conceded = home ? match.away_score : match.home_score;
      row.played++;
      row.goalsFor += scored;
      row.goalsAgainst += conceded;
      if (scored > conceded) row.won++;
      else if (scored === conceded) row.drawn++;
      else row.lost++;
    });
    row.points = row.won * 3 + row.drawn;
    return row;
  });
  const sortedTeams = [...(archive ? season : recorded)].sort((a, b) => b.points - a.points);

  return (
    <div>
      <section className="inner-hero compact">
        <div className="container">
          <p className="section-kicker light-kicker">
            LEAGUE TABLE
          </p>

          <h2>
            THE NUMBERS <span>MATTER.</span>
          </h2>

          <p>
            Every point. Every position. One clear table.
          </p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="table-heading">
            <div>
              <p className="section-kicker">
                PREMIER DIVISION
              </p>

              <h2>
                {archive ? 'Season snapshot' : 'Recorded fixtures only'}
              </h2>
            </div>

            <p>
              Ordered by points
            </p>
          </div>

          <p>{archive ? 'Phase 1 archive · 10 games per club. New results do not change this snapshot.'
            : 'Only finished Premier Division fixtures in the database count here. This is a partial table.'}</p>
          <button className="save-button" onClick={() => setArchive(!archive)}>
            {archive ? 'View recorded fixtures' : 'View season snapshot'}
          </button>
          <div className="table-scroll">
            <table className="standings-table">
              <thead>
                <tr>
                  <th>POS</th>
                  <th>CLUB</th>
                  <th>P</th>
                  <th>W</th>
                  <th>D</th>
                  <th>L</th>
                  <th>GF</th>
                  <th>GA</th>
                  <th>PTS</th>
                </tr>
              </thead>

              <tbody>
                {sortedTeams.map((team, index) => (
                  <tr key={team.id}>
                    <td className="position">
                      {index + 1}
                    </td>

                    <td className="table-club">
                      <div
                        className={'mini-emblem ' + team.group}
                      >
                        {team.code}
                      </div>

                      {team.name}
                    </td>

                    <td>
                      {team.played}
                    </td>

                    <td>
                      {team.won}
                    </td>

                    <td>
                      {team.drawn}
                    </td>

                    <td>
                      {team.lost}
                    </td>

                    <td>
                      {team.goalsFor}
                    </td>

                    <td>
                      {team.goalsAgainst}
                    </td>

                    <td className="points">
                      {team.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="table-footnote">
            P = played, W = wins, D = draws,
            L = losses, GF = goals for,
            GA = goals against, PTS = points.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Standings;