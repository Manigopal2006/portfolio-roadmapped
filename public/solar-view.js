(function () {
  const NS = 'http://www.w3.org/2000/svg';
  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  function mount(container, data) {
    container.classList.add('solar-model-view');
    const repos = data.solarRepos || [];
    if (!repos.length) {
      container.innerHTML = '<p class="section-description">No public repositories are available for the solar model.</p>';
      return;
    }
    const key = 'portfolio-repo-links-' + data.username.toLowerCase();
    let localLinks = [];
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) localLinks = saved.filter(pair => Array.isArray(pair) && pair.length === 2 && pair.every(name => typeof name === 'string'));
    } catch {}
    const sharedLinks = Array.isArray(data.linkedRepos) ? data.linkedRepos : [];
    let selection = { type: 'planet', name: [...repos].sort((a, b) => Date.parse(b.updated) - Date.parse(a.updated))[0].name };
    function save() {
      try { localStorage.setItem(key, JSON.stringify(localLinks)); } catch {}
      if (typeof window.renderHeroSolar === 'function') window.renderHeroSolar(data);
    }
    function render() {
      const model = SolarModel.build(repos, [...sharedLinks, ...localLinks]);
      const center = { x: 340, y: 220 };
      const points = new Map(model.planets.map(p => [p.name, {
        x: center.x + p.radius * 1.45 * Math.cos(p.angle),
        y: center.y + p.radius * .91 * Math.sin(p.angle)
      }]));
      const selectedPair = selection.type === 'eclipse'
        ? model.eclipses.find(e => e.a === selection.a && e.b === selection.b) : null;
      const isSelected = name => selection.type === 'planet' && selection.name === name ||
        selectedPair && (selectedPair.a === name || selectedPair.b === name);
      const rings = model.planets.map(p => `<ellipse cx="340" cy="220" rx="${p.radius * 1.45}" ry="${p.radius * .91}" class="solar-ring ${isSelected(p.name) ? 'active-ring' : ''}"/>`).join('');
      const colors = [
        ['#c6e2ef', '#6997b7', '#29465f'], ['#f5d3aa', '#c38a62', '#704934'],
        ['#c9d5c1', '#83a18a', '#405d51'], ['#d9d1ed', '#988bb9', '#51496e'],
        ['#e9c3ba', '#b47870', '#68433e'], ['#c0dce1', '#6c9da9', '#365a67']
      ];
      const planetGradients = model.planets.map(p => {
        const c = colors[p.index % colors.length];
        return `<radialGradient id="body-${p.index}" cx="30%" cy="25%" r="78%"><stop stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`;
      }).join('');
      let seed = 713;
      function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
      const stars = Array.from({ length: 105 }, () => {
        const x = 12 + random() * 656, y = 12 + random() * 416;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.35 + random() * .7).toFixed(1)}" opacity="${(.2 + random() * .5).toFixed(2)}"/>`;
      }).join('');
      const sunTexture = Array.from({ length: 38 }, () => {
        const x = 324 + random() * 32, y = 204 + random() * 32;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.4 + random() * 1.7).toFixed(1)}"/>`;
      }).join('');
      const connections = model.eclipses.map((e, i) => {
        const a = points.get(e.a), b = points.get(e.b);
        const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
        const active = selectedPair === e;
        return `<g class="eclipse-event ${active ? 'selected' : ''}" data-eclipse="${i}" tabindex="0" role="button" aria-label="${escape('Eclipse between ' + e.a + ' and ' + e.b)}">
          <title>${escape(e.a + ' / ' + e.b + ': ' + e.reasons.join(', '))}</title>
          <path class="eclipse-line" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>
          <circle class="eclipse-corona" cx="${x}" cy="${y}" r="10"/>
          <circle class="eclipse-light" cx="${x}" cy="${y}" r="7"/>
          <circle class="eclipse-shadow" cx="${x + 3}" cy="${y - 1}" r="6.5"/>
          <circle cx="${x}" cy="${y}" r="14" fill="transparent"/>
        </g>`;
      }).join('');
      const planets = model.planets.map(p => {
        const pos = points.get(p.name);
        return `<g class="solar-planet ${isSelected(p.name) ? 'selected' : ''}" data-planet="${p.index}" tabindex="0" role="button" aria-label="${escape(p.name + ', updated ' + dateLabel(p.updated))}">
          <title>${escape(p.name)}</title>
          <circle cx="${pos.x}" cy="${pos.y}" r="15" fill="transparent"/>
          <circle class="planet-halo" cx="${pos.x}" cy="${pos.y}" r="10"/>
          <circle class="planet-body" cx="${pos.x}" cy="${pos.y}" r="${6.5 + p.index % 3}" fill="url(#body-${p.index})"/>
          <text x="${pos.x + 11}" y="${pos.y - 9}">${p.index + 1}</text>
        </g>`;
      }).join('');
      let detail = '';
      if (selectedPair) {
        detail = `<strong>Eclipse · ${escape(selectedPair.a)} + ${escape(selectedPair.b)}</strong><span>${escape(selectedPair.reasons.join(' · '))}</span>`;
      } else {
        const p = model.planets.find(item => item.name === selection.name) || model.planets[0];
        detail = `<strong>${escape(p.name)}</strong><span>Updated ${escape(dateLabel(p.updated))} · ${escape(p.language || 'Repository')}</span>
          <a class="external-link" href="${githubLink(p.url)}" target="_blank" rel="noopener noreferrer">Open repository ↗</a>`;
      }
      const options = model.planets.map(p => `<option value="${escape(p.name)}">${escape(p.name)}</option>`).join('');
      container.innerHTML = `
        <p class="section-description">Recent updates orbit closer to the centre. Eclipses mark linked repositories, shared commits or commits in the same UTC minute.</p>
        <div class="solar-figure">
          <div class="solar-figure-top"><span>Orbital view</span><span>${model.planets.length} repositories</span></div>
          <svg viewBox="0 0 680 440" role="group" aria-label="Repository solar model">
            <defs>
              <radialGradient id="solar-sun" cx="35%" cy="30%"><stop stop-color="#fff9d7"/><stop offset=".42" stop-color="#ffd77f"/><stop offset=".8" stop-color="#e89942"/><stop offset="1" stop-color="#ba602c"/></radialGradient>
              <radialGradient id="solar-halo"><stop stop-color="#ffc86b" stop-opacity=".65"/><stop offset=".38" stop-color="#efaa55" stop-opacity=".2"/><stop offset="1" stop-color="#efaa55" stop-opacity="0"/></radialGradient>
              <clipPath id="sun-clip"><circle cx="340" cy="220" r="16"/></clipPath>
              ${planetGradients}
            </defs>
            <g class="solar-stars" aria-hidden="true">${stars}</g>
            <path class="solar-axis" d="M30 220H650M340 18V422"/>
            ${rings}
            <circle cx="340" cy="220" r="62" fill="url(#solar-halo)"/>
            <circle cx="340" cy="220" r="16" fill="url(#solar-sun)"/>
            <g clip-path="url(#sun-clip)" fill="#bd682e" opacity=".23">${sunTexture}</g>
            <text class="sun-label" x="340" y="250" text-anchor="middle">${escape(data.username)}</text>
            ${connections}${planets}
          </svg>
        </div>
        <div class="solar-detail" aria-live="polite">${detail}</div>
        <div class="solar-legend">
          <span><i class="legend-planet"></i> Repository</span>
          <span><i class="legend-eclipse"></i> Eclipse</span>
          <span>Distance shows update age</span>
        </div>
        <h4>Repositories by update</h4>
        <div class="solar-repo-list">${model.planets.map(p => `<button type="button" data-repo="${p.index}" aria-pressed="${selection.type === 'planet' && selection.name === p.name}"><span>${String(p.index + 1).padStart(2, '0')}</span>${escape(p.name)}</button>`).join('')}</div>
        ${model.eclipses.length ? `<h4>Eclipses</h4><div class="solar-events">${model.eclipses.map((e, i) => `<button type="button" data-eclipse="${i}" aria-pressed="${selectedPair === e}">${escape(e.a)} + ${escape(e.b)} <small>${escape(e.reasons.join(' · '))}</small></button>`).join('')}</div>` : '<p class="section-description">No eclipses in the available commit sample or linked pairs.</p>'}
        <details class="link-editor"><summary>Link two repositories</summary>
          <form class="repo-link-form"><label>First repository<select name="first" required>${options}</select></label>
          <label>Second repository<select name="second" required>${options}</select></label>
          <button type="submit">Add link</button></form>
          <p class="link-message" role="status"></p>
          <div class="saved-links">${localLinks.map((pair, i) => `<div>${escape(pair.join(' + '))} <button type="button" data-remove="${i}">Remove</button></div>`).join('')}</div>
          <p class="section-description">Links added here are saved in this browser. Shared links can be set in repo-links.json.</p>
        </details>`;
      const form = container.querySelector('.repo-link-form');
      form.elements.second.selectedIndex = Math.min(1, repos.length - 1);
      form.addEventListener('submit', event => {
        event.preventDefault();
        const a = form.elements.first.value, b = form.elements.second.value;
        const message = container.querySelector('.link-message');
        if (a === b) { message.textContent = 'Choose two different repositories.'; return; }
        if ([...sharedLinks, ...localLinks].some(pair => Array.isArray(pair) && pair.includes(a) && pair.includes(b))) {
          message.textContent = 'These repositories are already linked.'; return;
        }
        localLinks.push([a, b]);
        save();
        selection = { type: 'eclipse', a, b };
        render();
        container.querySelector('.link-editor').open = true;
      });
      container.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
        localLinks.splice(Number(button.dataset.remove), 1);
        save();
        selection = { type: 'planet', name: model.planets[0].name };
        render();
        container.querySelector('.link-editor').open = true;
      }));
      function select(target) {
        if (target.dataset.planet !== undefined || target.dataset.repo !== undefined) {
          const index = Number(target.dataset.planet ?? target.dataset.repo);
          selection = { type: 'planet', name: model.planets[index].name };
        } else {
          const pair = model.eclipses[Number(target.dataset.eclipse)];
          selection = { type: 'eclipse', a: pair.a, b: pair.b };
        }
        render();
        container.querySelector('.solar-detail').scrollIntoView({ block: 'nearest' });
      }
      container.querySelectorAll('[data-planet], [data-repo], [data-eclipse]').forEach(target => {
        target.addEventListener('click', () => select(target));
        if (target.namespaceURI === NS) target.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(target); }
        });
      });
    }
    render();
  }
  window.mountSolarView = mount;
})();
