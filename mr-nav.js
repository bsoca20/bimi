class MarketplaceRiskNav extends HTMLElement {
  connectedCallback() {
    this.style.cssText = 'display:block;position:static;';

    this.innerHTML = `
      <style>
        mr-nav * { box-sizing: border-box; margin: 0; padding: 0; }

        .mr-nav {
          display: inline-flex;
          align-items: center;
          height: 64px;
          gap: 0;
          position: relative;
          font-family: 'Josefin Sans', 'Futura', system-ui, sans-serif;
        }

        /* ── NAV ITEMS ── */
        .mr-item {
          position: static;
          display: flex;
          align-items: center;
          height: 100%;
          padding: 0 18px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.7);
          white-space: nowrap;
          gap: 5px;
          border-bottom: 2px solid transparent;
          transition: color .15s, border-color .15s;
          user-select: none;
          text-decoration: none;
        }
        .mr-item:hover {
          color: #fff;
          border-bottom-color: #e05a4e;
        }
        .mr-item svg.chev {
          width: 9px; height: 9px;
          stroke: currentColor; stroke-width: 2.5; fill: none;
          opacity: 0.45;
          transition: transform .2s;
          flex-shrink: 0;
        }
        .mr-item.open svg.chev { transform: rotate(180deg); opacity: 1; }
        .mr-item.open { color: #fff; border-bottom-color: #e05a4e; }

        /* ── DROPDOWN PORTAL ── */
        #mr-portal {
          position: fixed;
          top: 0; left: 0;
          width: 0; height: 0;
          z-index: 99999;
          pointer-events: none;
        }
        .mr-drop {
          position: absolute;
          background: #171B18;
          border: 1px solid #2a2a2a;
          border-radius: 14px;
          box-shadow: 0 16px 48px rgba(0,0,0,0.5);
          opacity: 0;
          pointer-events: none;
          transform: translateY(-6px);
          transition: opacity .18s, transform .18s;
          overflow: hidden;
        }
        .mr-drop.visible {
          opacity: 1;
          pointer-events: auto;
          transform: translateY(0);
        }

        /* ── EVENTS MEGA ── */
        #drop-events { width: 780px; display: grid; grid-template-columns: 210px 1fr; }

        .conf-list {
          border-right: 1px solid #222;
          padding: 12px 0;
          background: #111;
        }
        .conf-list-hdr {
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.18em; text-transform: uppercase;
          color: #333; padding: 4px 18px 10px;
        }
        .conf-tab {
          padding: 11px 18px; cursor: pointer;
          border-left: 2px solid transparent;
          display: flex; flex-direction: column; gap: 3px;
          transition: background .12s;
        }
        .conf-tab:hover, .conf-tab.active {
          background: #1a1a1a; border-left-color: #e05a4e;
        }
        .conf-badge {
          font-size: 8px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 2px 8px; border-radius: 999px; width: fit-content;
        }
        .b-tickets { background: rgba(224,90,78,.15); color: #e05a4e; border: 1px solid rgba(224,90,78,.25); }
        .b-early   { background: rgba(210,150,50,.12); color: #d4922a; border: 1px solid rgba(210,150,50,.2); }
        .b-soon    { background: rgba(255,255,255,.04); color: #444;   border: 1px solid #222; }
        .conf-name {
          font-size: 13px; font-weight: 700;
          color: #bbb; letter-spacing: 0.04em;
        }
        .conf-tab:hover .conf-name, .conf-tab.active .conf-name { color: #fff; }
        .conf-date { font-size: 10px; font-weight: 100; color: #3a3a3a; letter-spacing: 0.06em; }
        .conf-tab:hover .conf-date, .conf-tab.active .conf-date { color: #555; }
        .conf-list-footer {
          padding: 10px 18px 4px; border-top: 1px solid #1e1e1e; margin-top: 6px;
        }
        .conf-list-footer a {
          font-size: 11px; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase; color: #e05a4e;
          display: flex; align-items: center; gap: 5px;
          cursor: pointer; text-decoration: none;
        }

        .conf-detail { padding: 22px 24px; display: none; }
        .conf-detail.active { display: block; }
        .detail-hdr { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #222; }
        .detail-title {
          font-size: 15px; font-weight: 700;
          letter-spacing: 0.04em; color: #fff; margin-bottom: 3px;
        }
        .detail-meta {
          font-size: 11px; font-weight: 100;
          letter-spacing: 0.08em; color: #444;
        }
        .sub-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
        .sub-link {
          display: flex; align-items: center; gap: 9px;
          padding: 9px 12px; border-radius: 8px;
          cursor: pointer; transition: background .12s; text-decoration: none;
        }
        .sub-link:hover { background: #1e1e1e; }
        .sub-link svg {
          width: 14px; height: 14px;
          stroke: #333; stroke-width: 1.8; fill: none; flex-shrink: 0;
          transition: stroke .12s;
        }
        .sub-link:hover svg { stroke: #e05a4e; }
        .sub-link span {
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: #666; transition: color .12s;
        }
        .sub-link:hover span { color: #fff; }

        /* ── RESOURCES ── */
        #drop-resources { width: 256px; padding: 8px; }
        .res-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 12px; border-radius: 8px;
          cursor: pointer; transition: background .12s; text-decoration: none;
        }
        .res-item:hover { background: #1e1e1e; }
        .res-item svg {
          width: 14px; height: 14px;
          stroke: #333; stroke-width: 1.8; fill: none; flex-shrink: 0;
          transition: stroke .12s;
        }
        .res-item:hover svg { stroke: #e05a4e; }
        .res-item span {
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase;
          color: #666; transition: color .12s;
        }
        .res-item:hover span { color: #fff; }
      </style>

      <link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@100;300;700&display=swap" rel="stylesheet"/>

      <nav class="mr-nav">

        <!-- EVENTS -->
        <div class="mr-item" id="mr-events-trigger" data-drop="drop-events">
          Events
          <svg class="chev" viewBox="0 0 10 6"><polyline points="1,1 5,5 9,1"/></svg>
        </div>

        <!-- ADVISORY BOARD -->
        <a class="mr-item" href="/advisory-board">Advisory Board</a>

        <!-- RESOURCES -->
        <div class="mr-item" id="mr-resources-trigger" data-drop="drop-resources">
          Resources
          <svg class="chev" viewBox="0 0 10 6"><polyline points="1,1 5,5 9,1"/></svg>
        </div>

      </nav>

      <!-- PORTAL for dropdowns (appended to body) -->
      <div id="mr-portal">

        <!-- EVENTS MEGA -->
        <div class="mr-drop" id="drop-events">
          <div class="conf-list">
            <div class="conf-list-hdr">2026 – 2027</div>
            <div class="conf-tab active" data-conf="nyc">
              <div class="conf-badge b-tickets">Get Tickets</div>
              <div class="conf-name">New York, NYC</div>
              <div class="conf-date">Sept 14–16, 2026</div>
            </div>
            <div class="conf-tab" data-conf="sao">
              <div class="conf-badge b-early">Early Bird</div>
              <div class="conf-name">São Paulo, BR</div>
              <div class="conf-date">Oct 13–15, 2026</div>
            </div>
            <div class="conf-tab" data-conf="lon">
              <div class="conf-badge b-early">Early Bird</div>
              <div class="conf-name">London, UK</div>
              <div class="conf-date">Nov 2–3, 2026</div>
            </div>
            <div class="conf-tab" data-conf="atx">
              <div class="conf-badge b-soon">Coming soon</div>
              <div class="conf-name">Austin, TX</div>
              <div class="conf-date">TBD, 2027</div>
            </div>
            <div class="conf-tab" data-conf="sf">
              <div class="conf-badge b-soon">Coming soon</div>
              <div class="conf-name">San Francisco, CA</div>
              <div class="conf-date">May 11–13, 2027</div>
            </div>
            <div class="conf-list-footer">
              <a href="/all-events">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                All events
              </a>
            </div>
          </div>

          <div style="background:#171B18">
            <div class="conf-detail active" id="det-nyc">
              <div class="detail-hdr">
                <div class="detail-title">Marketplace Risk New York</div>
                <div class="detail-meta">MRNYC26 · Sept 14–16, 2026 · New York, NY</div>
              </div>
              <div class="sub-grid">
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M20 12V22H4V12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/></svg><span>Register Now</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>About</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Call for Speakers</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg><span>Draft Agenda</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg><span>Program Book</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><span>Speaker Lineup</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg><span>Event Sponsors</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg><span>Scholarship</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Photo Gallery</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Logistics</span></a>
              </div>
            </div>
            <div class="conf-detail" id="det-sao">
              <div class="detail-hdr">
                <div class="detail-title">Digital Risk Summit São Paulo</div>
                <div class="detail-meta">DRSAO26 · Oct 13–15, 2026 · São Paulo, BR</div>
              </div>
              <div class="sub-grid">
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M20 12V22H4V12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/></svg><span>Register Now</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>About</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Call for Speakers</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg><span>Draft Agenda</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg><span>Program Book</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><span>Speaker Lineup</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg><span>Event Sponsors</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg><span>Scholarship</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Photo Gallery</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Logistics</span></a>
              </div>
            </div>
            <div class="conf-detail" id="det-lon">
              <div class="detail-hdr">
                <div class="detail-title">Marketplace Risk Global Summit</div>
                <div class="detail-meta">MRGS26 · Nov 2–3, 2026 · London, UK</div>
              </div>
              <div class="sub-grid">
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M20 12V22H4V12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/></svg><span>Register Now</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>About</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Call for Speakers</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg><span>Draft Agenda</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg><span>Program Book</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><span>Speaker Lineup</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg><span>Event Sponsors</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg><span>Scholarship</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Photo Gallery</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Logistics</span></a>
              </div>
            </div>
            <div class="conf-detail" id="det-atx">
              <div class="detail-hdr">
                <div class="detail-title">Marketplace Risk Austin Conference</div>
                <div class="detail-meta">MRATX27 · TBD, 2027 · Austin, TX</div>
              </div>
              <div class="sub-grid">
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M20 12V22H4V12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/></svg><span>Register Now</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>About</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Call for Speakers</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg><span>Draft Agenda</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg><span>Program Book</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><span>Speaker Lineup</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg><span>Event Sponsors</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg><span>Scholarship</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Photo Gallery</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Logistics</span></a>
              </div>
            </div>
            <div class="conf-detail" id="det-sf">
              <div class="detail-hdr">
                <div class="detail-title">Marketplace Risk Management Conference</div>
                <div class="detail-meta">MRMC27 · May 11–13, 2027 · San Francisco, CA</div>
              </div>
              <div class="sub-grid">
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M20 12V22H4V12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/></svg><span>Register Now</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>About</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Call for Speakers</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg><span>Draft Agenda</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg><span>Program Book</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><span>Speaker Lineup</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg><span>Event Sponsors</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg><span>Scholarship</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>Photo Gallery</span></a>
                <a class="sub-link" href="#"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Logistics</span></a>
              </div>
            </div>
          </div>
        </div>

        <!-- RESOURCES -->
        <div class="mr-drop" id="drop-resources">
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg><span>Virtual Events</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg><span>Blog</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg><span>Excellence Program</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg><span>Job Opportunities</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M4 22h16a2 2 0 002-2V4a2 2 0 00-2-2H8a2 2 0 00-2 2v2"/><path d="M2 14h12"/></svg><span>Marketplace Risk Monitor</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M12 1a3 3 0 100 6 3 3 0 000-6z"/><path d="M12 22v-8"/><path d="M5 3l7 4 7-4"/></svg><span>Platform Podcast</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span>Vendor Directory</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg><span>Weekly e-Newsletter</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg><span>Store</span></a>
          <a class="res-item" href="#"><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg><span>Contact Us</span></a>
        </div>

      </div>
    `;

    // Move portal to body to escape any overflow:hidden
    const portal = this.querySelector('#mr-portal');
    document.body.appendChild(portal);

    // Conference tab switching
    portal.querySelectorAll('.conf-tab').forEach(tab => {
      tab.addEventListener('mouseenter', () => {
        portal.querySelectorAll('.conf-tab').forEach(t => t.classList.remove('active'));
        portal.querySelectorAll('.conf-detail').forEach(d => d.classList.remove('active'));
        tab.classList.add('active');
        const det = portal.querySelector('#det-' + tab.dataset.conf);
        if (det) det.classList.add('active');
      });
    });

    // Dropdown logic
    const triggers = this.querySelectorAll('.mr-item[data-drop]');
    let activeTimeout = null;

    triggers.forEach(trigger => {
      const dropId = trigger.dataset.drop;
      const drop = portal.querySelector('#' + dropId);

      const show = () => {
        clearTimeout(activeTimeout);
        // Hide all first
        portal.querySelectorAll('.mr-drop').forEach(d => d.classList.remove('visible'));
        this.querySelectorAll('.mr-item').forEach(i => i.classList.remove('open'));
        // Position dropdown
        const rect = trigger.getBoundingClientRect();
        drop.style.top  = (rect.bottom + window.scrollY) + 'px';
        drop.style.left = rect.left + 'px';
        // Show
        drop.classList.add('visible');
        drop.style.pointerEvents = 'auto';
        trigger.classList.add('open');
      };

      const hide = () => {
        activeTimeout = setTimeout(() => {
          drop.classList.remove('visible');
          trigger.classList.remove('open');
        }, 120);
      };

      trigger.addEventListener('mouseenter', show);
      trigger.addEventListener('mouseleave', hide);
      drop.addEventListener('mouseenter', () => clearTimeout(activeTimeout));
      drop.addEventListener('mouseleave', hide);
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (!this.contains(e.target) && !portal.contains(e.target)) {
        portal.querySelectorAll('.mr-drop').forEach(d => d.classList.remove('visible'));
        this.querySelectorAll('.mr-item').forEach(i => i.classList.remove('open'));
      }
    });
  }

  disconnectedCallback() {
    const portal = document.getElementById('mr-portal');
    if (portal) portal.remove();
  }
}

customElements.define('mr-nav', MarketplaceRiskNav);
