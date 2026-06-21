import Portal from './Portal.jsx'

export default function Body() {
  return (
    <section className="col-l">
      <div className="abstract-label">Abstract</div>
      <p className="abstract">
        <span className="drop">M</span>
        aitreyi is an undergraduate computer science student at JUET Guna,
        working in full-stack development, backend engineering, and applied
        machine learning. This document presents her work — education,
        experience, projects, and contact channels — through Figure 1.1, a
        tree on which each fruit corresponds to one external resource
        (LinkedIn, GitHub, résumé, e-mail, projects, hackathons). The reader
        is invited to interact with the figure directly.
      </p>

      <div className="details">
        <h3>1.1 Education <span>// formative_data</span></h3>
        <div className="item">
          <div className="role">B.Tech, Computer Science &amp; Engineering</div>
          <div className="org">
            Jaypee University of Engineering &amp; Technology, Guna · CGPA 7.6 / 10
          </div>
          <div className="meta">expected May 2028</div>
        </div>
        <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', marginTop: '6px' }}>
          <em>Coursework:</em> Data Structures &amp; Algorithms, Object-Oriented
          Programming, Operating Systems, Database Management Systems, Computer
          Networks.
        </p>

        <h3>1.2 Experience <span>// labeled_observations</span></h3>
        <div className="item">
          <div className="role">Python Developer Intern</div>
          <div className="org">Urjayan Solar Private Limited · New Delhi</div>
          <div className="meta">2025</div>
          <p style={{ fontSize: '13.5px', marginTop: '6px', color: 'var(--ink)' }}>
            Built full-stack AI applications in Python and Django — backend
            logic, REST API design, and frontend integration. Designed Django
            models, views, and serializers for AI-driven features. Collaborated
            on web interfaces for solar-energy management workflows.
          </p>
        </div>

        <h3>1.3 Selected Project <span>// experiment_no_1</span></h3>
        <div className="item">
          <div className="role">Touristique — Tourist Guidance &amp; Hotel Booking Platform</div>
          <div className="org">JavaScript · Python · Node.js · Hackathon Team Project (2024)</div>
          <p style={{ fontSize: '13.5px', marginTop: '6px', color: 'var(--ink)' }}>
            Web platform with hotel booking, curated destination recommendations,
            and community reviews. Implemented backend routing and API endpoints
            in Node.js and Python. Delivered end-to-end with a team under
            hackathon time constraints.
          </p>
        </div>

        <h3>1.4 Technical Skills <span>// feature_set</span></h3>
        <div className="skills">
          {['C++','Python','JavaScript','HTML','CSS','Node.js','Django','REST APIs','SQL','MongoDB','Git','GitHub','VS Code','Postman'].map(s => (
            <span key={s} className="skill">{s}</span>
          ))}
        </div>

        <h3>1.5 Currently Learning <span>// in_training</span></h3>
        <p style={{ fontSize: '14px', color: 'var(--ink)', lineHeight: 1.7 }}>
          Django and Express.js for structured backend development; MySQL
          schema design, indexing, and query optimisation; REST API design
          principles and introductory system design.
        </p>

        {/* PORTAL VIEWER embedded between 1.5 and the footnote */}
        <Portal />

        <div className="footnote">
          The fruits on Figure 1.1 are interactive. Hover to read their label;
          click to dislodge them — each opens the corresponding resource in a
          new tab. A small piece of code worth more than a printed link.
        </div>
      </div>
    </section>
  )
}
