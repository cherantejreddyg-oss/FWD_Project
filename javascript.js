/* =================================================================
   NEXTRACK — India Fleet Intelligence Platform
   JavaScript  |  nextrack.js
================================================================= */

// =====================================================
// PAGE NAVIGATION
// =====================================================
function goTo(page) {
  const pages = { home: 'home-page', login: 'login-page', register: 'register-page' };
  // Hide all auth pages
  ['home-page','login-page','register-page'].forEach(id => {
    const el = document.getElementById(id);
    if(el) { el.classList.remove('hide'); el.style.display='none'; }
  });
  if(page === 'home') {
    document.getElementById('home-page').style.display='flex';
    initHomeWorldMap();
  } else if(page === 'login') {
    document.getElementById('login-page').style.display='flex';
    startBgCanvas('bg-canvas');
  } else if(page === 'register') {
    document.getElementById('register-page').style.display='flex';
    startBgCanvas('reg-canvas');
  }
}

// =====================================================
// HOME WORLD MAP
// =====================================================
let homeWorldMap = null;
let homeVehicleMarkers = [];
let homeVehicles = [];

function initHomeWorldMap() {
  if(homeWorldMap) { homeWorldMap.invalidateSize(); return; }

  homeWorldMap = L.map('home-world-map', {
    center: [20, 0],
    zoom: 2,
    zoomControl: false,
    attributionControl: false,
    scrollWheelZoom: false,
    dragging: false,
    doubleClickZoom: false,
    keyboard: false,
    touchZoom: false,
  });

  // Real world map tiles
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 6,
  }).addTo(homeWorldMap);

  // Spawn demo vehicles across the world
  const worldVehicles = [
    { lat:20.5, lng:78.9, city:'India', emoji:'🚛' },
    { lat:28.6, lng:77.2, city:'Delhi', emoji:'🚗' },
    { lat:19.0, lng:72.8, city:'Mumbai', emoji:'🚌' },
    { lat:51.5, lng:-0.1, city:'London', emoji:'🚗' },
    { lat:48.8, lng:2.3, city:'Paris', emoji:'🚛' },
    { lat:40.7, lng:-74.0, city:'New York', emoji:'🚗' },
    { lat:35.6, lng:139.6, city:'Tokyo', emoji:'🚌' },
    { lat:-33.8, lng:151.2, city:'Sydney', emoji:'🚗' },
    { lat:55.7, lng:37.6, city:'Moscow', emoji:'🚛' },
    { lat:39.9, lng:116.4, city:'Beijing', emoji:'🚗' },
    { lat:-23.5, lng:-46.6, city:'Sao Paulo', emoji:'🚛' },
    { lat:1.3, lng:103.8, city:'Singapore', emoji:'🚗' },
    { lat:25.2, lng:55.3, city:'Dubai', emoji:'🚗' },
    { lat:6.5, lng:3.4, city:'Lagos', emoji:'🚌' },
    { lat:30.0, lng:31.2, city:'Cairo', emoji:'🚛' },
  ];

  worldVehicles.forEach((v, i) => {
    const col = ['#00e676','#ffd600','#00d4ff'][i%3];
    const speed = Math.floor(30 + Math.random() * 70);
    const icon = L.divIcon({
      className: '',
      html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="font-family:'Share Tech Mono',monospace;font-size:8px;color:${col};text-shadow:0 0 6px ${col};white-space:nowrap;font-weight:700;background:rgba(0,0,0,0.7);padding:1px 3px;">${v.city}</div>
        <div style="width:16px;height:16px;border-radius:50%;background:${col};border:2px solid #000;display:flex;align-items:center;justify-content:center;font-size:9px;box-shadow:0 0 8px ${col};">${v.emoji}</div>
        <div style="font-family:'Share Tech Mono',monospace;font-size:7px;color:${col};margin-top:1px;">${speed} km/h</div>
      </div>`,
      iconSize: [50, 36],
      iconAnchor: [25, 18],
    });
    const marker = L.marker([v.lat, v.lng], { icon }).addTo(homeWorldMap);
    homeVehicles.push({ ...v, marker, lat: v.lat, lng: v.lng,
      vx: (Math.random()-0.5)*0.02, vy: (Math.random()-0.5)*0.01, col, speed });
  });

  // Animate vehicles slowly moving across world map
  setInterval(() => {
    homeVehicles.forEach(v => {
      v.lat += v.vy; v.lng += v.vx;
      if(v.lat > 70 || v.lat < -50) v.vy *= -1;
      if(v.lng > 180 || v.lng < -180) v.vx *= -1;
      v.speed += (Math.random()-0.5)*3;
      v.speed = Math.max(20, Math.min(95, v.speed));
      const col = v.col;
      const icon = L.divIcon({
        className: '',
        html: `<div style="display:flex;flex-direction:column;align-items:center;">
          <div style="font-family:'Share Tech Mono',monospace;font-size:8px;color:${col};text-shadow:0 0 6px ${col};white-space:nowrap;font-weight:700;background:rgba(0,0,0,0.7);padding:1px 3px;">${v.city}</div>
          <div style="width:16px;height:16px;border-radius:50%;background:${col};border:2px solid #000;display:flex;align-items:center;justify-content:center;font-size:9px;box-shadow:0 0 8px ${col};">${v.emoji}</div>
          <div style="font-family:'Share Tech Mono',monospace;font-size:7px;color:${col};margin-top:1px;">${Math.round(v.speed)} km/h</div>
        </div>`,
        iconSize: [50, 36], iconAnchor: [25, 18],
      });
      v.marker.setLatLng([v.lat, v.lng]);
      v.marker.setIcon(icon);
    });
  }, 800);
}

// Background canvas for login/register pages only
const bgAnimations = {};
function startBgCanvas(canvasId) {
  if(bgAnimations[canvasId]) return;
  const c = document.getElementById(canvasId);
  if(!c) return;
  const ctx = c.getContext('2d');
  let W, H, nodes = [];
  function resize() { W = c.width = c.offsetWidth || window.innerWidth; H = c.height = c.offsetHeight || window.innerHeight; }
  function initN() {
    nodes = [];
    for(let i=0;i<55;i++) nodes.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4,r:1+Math.random()*2});
  }
  function draw() {
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle='rgba(0,212,255,0.035)'; ctx.lineWidth=1;
    for(let x=0;x<W;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=0;y<H;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    for(let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){
      const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<140){ctx.strokeStyle=`rgba(0,212,255,${.07*(1-d/140)})`;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(nodes[i].x,nodes[i].y);ctx.lineTo(nodes[j].x,nodes[j].y);ctx.stroke();}
    }
    nodes.forEach(n=>{n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1;ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fillStyle='rgba(0,212,255,.35)';ctx.fill();});
    requestAnimationFrame(draw);
  }
  resize(); initN(); draw();
  bgAnimations[canvasId] = true;
  window.addEventListener('resize', ()=>{ resize(); initN(); });
}

// =====================================================
// USER STORAGE (localStorage)
// =====================================================
function getUsers() {
  try { return JSON.parse(localStorage.getItem('nextrack_users') || '[]'); } catch(e) { return []; }
}

function saveUsers(users) {
  localStorage.setItem('nextrack_users', JSON.stringify(users));
}

function getUserByUsername(uname) {
  return getUsers().find(u => u.username.toLowerCase() === uname.toLowerCase());
}

// Pre-seed a default admin if no users exist
function seedAdmin() {
  if(getUsers().length === 0) {
    saveUsers([{
      username: 'admin',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@nextrack.in',
      company: 'NEXTRACK HQ',
      role: 'Fleet Manager',
      phone: '+91 98765 00000',
      createdAt: new Date().toISOString()
    }]);
  }
}

seedAdmin();

// =====================================================
// REGISTER
// =====================================================
function checkUsernameAvail() {
  const val = document.getElementById('reg-uname').value.trim();
  const el = document.getElementById('uname-avail');
  if(!val) { el.textContent=''; return; }
  const exists = getUserByUsername(val);
  el.style.color = exists ? 'var(--red)' : 'var(--green)';
  el.textContent = exists ? '✗ Username already taken' : '✓ Username available';
}

function checkPwdStrength() {
  const pwd = document.getElementById('reg-pwd').value;
  const fill = document.getElementById('pwd-fill');
  const txt = document.getElementById('pwd-txt');
  let strength = 0;
  if(pwd.length >= 6) strength++;
  if(pwd.length >= 10) strength++;
  if(/[A-Z]/.test(pwd)) strength++;
  if(/[0-9]/.test(pwd)) strength++;
  if(/[^A-Za-z0-9]/.test(pwd)) strength++;

  const pct = (strength / 5) * 100;
  const colors = ['#ff1744','#ff6d00','#ffd600','#00e676','#00d4ff'];
  const labels = ['Very Weak','Weak','Fair','Strong','Very Strong'];
  fill.style.width = pct + '%';
  fill.style.background = colors[strength-1] || 'var(--border)';
  txt.style.color = colors[strength-1] || 'var(--muted)';
  txt.textContent = pwd.length ? (labels[strength-1] || 'Very Weak') : 'Enter a password';
  checkPwdMatch();
}

function checkPwdMatch() {
  const p1 = document.getElementById('reg-pwd').value;
  const p2 = document.getElementById('reg-cpwd').value;
  const el = document.getElementById('cpwd-txt');
  if(!p2) { el.textContent=''; return; }
  el.style.color = p1===p2 ? 'var(--green)' : 'var(--red)';
  el.textContent = p1===p2 ? '✓ Passwords match' : '✗ Passwords do not match';
}

function doRegister() {
  const uname = document.getElementById('reg-uname').value.trim();
  const pwd = document.getElementById('reg-pwd').value;
  const vehicle = document.getElementById('reg-vehicle').value.trim().toUpperCase();
  const err = document.getElementById('reg-err');

  if(!uname || !pwd || !vehicle) {
    err.textContent = '⚠ All fields are required.'; err.style.display='block'; return;
  }
  if(pwd.length < 6) {
    err.textContent = '⚠ Password must be at least 6 characters.'; err.style.display='block'; return;
  }
  if(getUserByUsername(uname)) {
    err.textContent = '⚠ Username already taken. Choose another.'; err.style.display='block'; return;
  }

  err.style.display='none';
  const users = getUsers();
  users.push({ username: uname, password: pwd, vehicleNumber: vehicle, createdAt: new Date().toISOString() });
  saveUsers(users);

  document.getElementById('reg-form').style.display = 'none';
  document.getElementById('reg-success').style.display = 'block';
}

// =====================================================
// LOGIN
// =====================================================
let loggedUser = '';

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-pass').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
  document.getElementById('login-user').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
});

function doLogin() {
  const u = document.getElementById('login-user').value.trim();
  const p = document.getElementById('login-pass').value.trim();
  const err = document.getElementById('login-err');

  if(!u || !p) { err.textContent='⚠ Please enter your username and password.'; err.style.display='block'; return; }

  // Match by email or username
  const users = getUsers();
  const user = users.find(u2 => (u2.email && u2.email.toLowerCase() === u.toLowerCase()) || u2.username.toLowerCase() === u.toLowerCase());
  if(user && user.password === p) {
    err.style.display='none';
    loggedUser = user.username;
    document.getElementById('user-name').textContent = user.firstName || user.username;
    document.getElementById('user-av').textContent = (user.firstName || user.username)[0].toUpperCase();

    // Animate out
    ['home-page','login-page','register-page'].forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.style.display='none';
    });
    document.getElementById('app').style.display = 'flex';
    initApp();
  } else {
    err.textContent = '⚠ Incorrect username or password.';
    err.style.display = 'block';
    document.getElementById('login-pass').value = '';
  }
}

function doLogout() {
  document.getElementById('app').style.display='none';
  loggedUser='';
  // Reset login form
  document.getElementById('login-user').value='';
  document.getElementById('login-pass').value='';
  document.getElementById('login-err').style.display='none';
  // Cleanup map
  if(leafMap) { leafMap.remove(); leafMap=null; appInited=false; }
  // Go to home
  goTo('home');
}


// DATA
// =====================================================
// Major Indian city coords
const INDIA_CITIES = {
  'Mumbai':     [19.0760, 72.8777],
  'Delhi':      [28.6139, 77.2090],
  'Bengaluru':  [12.9716, 77.5946],
  'Hyderabad':  [17.3850, 78.4867],
  'Chennai':    [13.0827, 80.2707],
  'Kolkata':    [22.5726, 88.3639],
  'Pune':       [18.5204, 73.8567],
  'Ahmedabad':  [23.0225, 72.5714],
  'Jaipur':     [26.9124, 75.7873],
  'Surat':      [21.1702, 72.8311],
  'Lucknow':    [26.8467, 80.9462],
  'Nagpur':     [21.1458, 79.0882],
  'Visakhapatnam':[17.6868, 83.2185],
  'Bhopal':     [23.2599, 77.4126],
  'Patna':      [25.5941, 85.1376],
  'Chandigarh': [30.7333, 76.7794],
  'Kochi':      [9.9312, 76.2673],
  'Indore':     [22.7196, 75.8577],
};

const CITY_NAMES = Object.keys(INDIA_CITIES);

const V_TYPES = ['TRUCK','VAN','SEDAN','MOTORCYCLE','BUS','AUTO RICKSHAW'];
const DRIVERS = ['Ravi Kumar','Suresh Patel','Amit Singh','Priya Sharma','Rajesh Nair','Kavitha Reddy','Mohan Das','Sunita Rao','Arun Verma','Deepak Joshi'];

let vehicles = [], alerts = [], geofences = [], leafMap = null, leafMarkers = {}, leafTrails = {};
let selectedV = null, showTrails = false, mapFilter = 'all', appInited = false;
let speedHist = {}, vehicleHistory = {}, trafficSignals = [];

function generateInitialHistory(v) {
  const events = [];
  const eventTypes = [
    { type:'TRIP START', detail: ()=>`Engine started in ${v.city}`, color:'#00e676' },
    { type:'SPEED ALERT', detail: ()=>`Speed ${Math.floor(90+Math.random()*40)} km/h recorded`, color:'#ff1744' },
    { type:'FUEL STOP', detail: ()=>`Refuelled at ${v.city} fuel station`, color:'#ffd600' },
    { type:'GEOFENCE ENTRY', detail: ()=>`Entered ${['Depot Zone','Delivery Hub','Toll Gate'][Math.floor(Math.random()*3)]}`, color:'#00d4ff' },
    { type:'TRIP END', detail: ()=>`Vehicle parked in ${v.city}`, color:'#7b61ff' },
    { type:'IDLE', detail: ()=>`Idling for ${Math.floor(5+Math.random()*30)} mins`, color:'#ffd600' },
    { type:'ROUTE CHANGE', detail: ()=>`Route updated via ${['NH48','NH44','NH8','NH3'][Math.floor(Math.random()*4)]}`, color:'#00d4ff' },
  ];

  const now = new Date();
  let t = new Date(now - 8*3600*1000);
  for(let i=0; i<12; i++) {
    t = new Date(t.getTime() + Math.floor(15+Math.random()*60)*60000);
    if(t > now) break;
    const ev = eventTypes[Math.floor(Math.random()*eventTypes.length)];
    events.push({
      type: ev.type,
      detail: ev.detail(),
      color: ev.color,
      time: t.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
      date: t.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}),
      lat: v.lat + (Math.random()-0.5)*0.2,
      lng: v.lng + (Math.random()-0.5)*0.2,
      distance: Math.floor(Math.random()*50),
      speed: Math.floor(Math.random()*100),
    });
  }
  return events.reverse();
}

function populateHistorySelect() {
  const sel = document.getElementById('hist-v-select');
  if(!sel) return;
  const cur = sel.value;
  sel.innerHTML = '<option value="">— Select Vehicle —</option>' +
    vehicles.map(v=>`<option value="${v.id}" ${v.id===cur?'selected':''}>${v.id} · ${v.city}</option>`).join('');
}

function renderHistory() {
  const sel = document.getElementById('hist-v-select');
  const panel = document.getElementById('history-panel');
  if(!sel || !panel) return;
  const vid = sel.value;
  if(!vid) {
    panel.innerHTML='<div style="text-align:center;padding:30px 10px;color:var(--muted);font-family:var(--font-mono);font-size:9px;letter-spacing:2px;">SELECT A VEHICLE ABOVE</div>';
    return;
  }
  const v = vehicles.find(v=>v.id===vid);
  if(!v) return;
  const hist = vehicleHistory[vid] || [];

  const totalDist = hist.reduce((s,e)=>s+e.distance,0);
  const maxSpd = hist.length ? Math.max(...hist.map(e=>e.speed)) : 0;

  panel.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
      <div style="background:var(--card);border:1px solid var(--border);padding:8px 10px;text-align:center;">
        <div style="font-family:var(--font-mono);font-size:16px;color:var(--accent);">${hist.length}</div>
        <div style="font-size:8px;color:var(--muted);letter-spacing:2px;text-transform:uppercase;">Events</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);padding:8px 10px;text-align:center;">
        <div style="font-family:var(--font-mono);font-size:16px;color:var(--green);">${totalDist} km</div>
        <div style="font-size:8px;color:var(--muted);letter-spacing:2px;text-transform:uppercase;">Distance</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);padding:8px 10px;text-align:center;">
        <div style="font-family:var(--font-mono);font-size:16px;color:var(--yellow);">${maxSpd} km/h</div>
        <div style="font-size:8px;color:var(--muted);letter-spacing:2px;text-transform:uppercase;">Top Speed</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);padding:8px 10px;text-align:center;">
        <div style="font-family:var(--font-mono);font-size:16px;color:var(--text);">${v.city}</div>
        <div style="font-size:8px;color:var(--muted);letter-spacing:2px;text-transform:uppercase;">Base City</div>
      </div>
    </div>
    <div style="font-size:8px;letter-spacing:2px;color:var(--muted);font-family:var(--font-mono);text-transform:uppercase;margin-bottom:8px;padding-bottom:5px;border-bottom:1px solid var(--border);">Today's Timeline</div>
    ${hist.length === 0
      ? `<div style="text-align:center;padding:20px;color:var(--muted);font-size:11px;">No history yet</div>`
      : hist.map(e=>`
        <div class="hist-entry" style="border-left-color:${e.color}">
          <div class="hist-entry-top">
            <div class="hist-event" style="color:${e.color}">${e.type}</div>
            <div class="hist-time">${e.time} · ${e.date}</div>
          </div>
          <div class="hist-detail">${e.detail}</div>
          <div class="hist-loc">📍 ${e.lat.toFixed(3)}°N ${e.lng.toFixed(3)}°E · ${e.distance} km · ${e.speed} km/h</div>
        </div>
      `).join('')
    }
  `;
}

function initApp() {
  if(appInited) return;
  appInited = true;
  initLeafletMap();
  initVehicles();
  initGeofences();
  initAlertsData();
  renderAll();
  setInterval(simUpdate, 300);
  // Refresh traffic signal colors every 30s
  setInterval(()=>{ if(showTrafficSignals) renderTrafficSignals(); }, 30000);
  setInterval(updateClock, 1000);
  updateClock();
  buildStaticBars();
}

// =====================================================
// LEAFLET MAP
// =====================================================
function initLeafletMap() {
  leafMap = L.map('map', {
    center: [20.5937, 78.9629],
    zoom: 5,
    zoomControl: false,
    attributionControl: true,
  });

  // Dark styled tile layer
  // Esri World Street Map - real looking map with English labels
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles © Esri',
    maxZoom: 19,
  }).addTo(leafMap);

  L.control.zoom({ position: 'bottomright' }).addTo(leafMap);

  // Load India state borders from GeoJSON
  loadStateBorders();

  // Add traffic signals at major intersections
  addTrafficSignals();
}

function loadStateBorders() {
  // Fetch India states GeoJSON from a public source
  fetch('https://raw.githubusercontent.com/geohacker/india/master/state/india_telengana.geojson')
    .catch(()=>null); // fallback: draw manual state outlines

  // State border polygons removed
}

function addTrafficSignals() {
  // Major city traffic signal hotspots across India
  const signals = [
    { city:'Mumbai', lat:19.0550, lng:72.8350, road:'Western Express Hwy' },
    { city:'Mumbai', lat:19.1200, lng:72.8650, road:'Andheri Junction' },
    { city:'Delhi', lat:28.6328, lng:77.2197, road:'Connaught Place' },
    { city:'Delhi', lat:28.5672, lng:77.3210, road:'Noida Border' },
    { city:'Bengaluru', lat:12.9352, lng:77.6245, road:'Silk Board Junction' },
    { city:'Bengaluru', lat:13.0012, lng:77.5955, road:'Hebbal Flyover' },
    { city:'Hyderabad', lat:17.4455, lng:78.3489, road:'Hitech City Signal' },
    { city:'Hyderabad', lat:17.3760, lng:78.4744, road:'Mehdipatnam X' },
    { city:'Chennai', lat:13.0604, lng:80.2496, road:'Anna Salai Signal' },
    { city:'Chennai', lat:13.0100, lng:80.2437, road:'Kathipara Junction' },
    { city:'Kolkata', lat:22.5448, lng:88.3426, road:'Park Street Signal' },
    { city:'Pune', lat:18.5196, lng:73.8553, road:'Swargate Junction' },
    { city:'Ahmedabad', lat:23.0395, lng:72.5684, road:'APMC Signal' },
    { city:'Jaipur', lat:26.9124, lng:75.7873, road:'Sindhi Camp' },
    { city:'Surat', lat:21.1956, lng:72.8298, road:'Udhna Darwaja' },
    { city:'Lucknow', lat:26.8562, lng:80.9485, road:'Hazratganj Chowk' },
    { city:'Nagpur', lat:21.1495, lng:79.0811, road:'Zero Mile Signal' },
    { city:'Chandigarh', lat:30.7381, lng:76.7972, road:'Sector 17 Signal' },
    { city:'Kochi', lat:9.9816, lng:76.2999, road:'Edapally Junction' },
    { city:'Indore', lat:22.7193, lng:75.8567, road:'Rajwada Chowk' },
  ];

  trafficSignals = signals;
  renderTrafficSignals();
}

let trafficLayer = L.layerGroup();
let showTrafficSignals = false;

function renderTrafficSignals() {
  trafficLayer.clearLayers();
  if(!showTrafficSignals) return;

  trafficSignals.forEach(sig => {
    // Random traffic status simulation
    const statuses = ['green','red','yellow'];
    const status = statuses[Math.floor(Math.random()*3)];
    const colors = { green:'#00e676', red:'#ff1744', yellow:'#ffd600' };
    const col = colors[status];
    const countdown = Math.floor(Math.random()*90)+10;

    const icon = L.divIcon({
      className: '',
      html: `<div style="
        display:flex;flex-direction:column;align-items:center;cursor:pointer;
      ">
        <div style="
          width:14px;height:14px;border-radius:50%;
          background:${col};
          box-shadow:0 0 10px ${col}, 0 0 20px ${col}44;
          border:2px solid rgba(0,0,0,0.6);
        "></div>
        <div style="
          font-family:'Share Tech Mono',monospace;font-size:7px;
          color:${col};white-space:nowrap;margin-top:2px;
          text-shadow:0 0 4px ${col};
        ">${countdown}s</div>
      </div>`,
      iconSize: [20, 28],
      iconAnchor: [10, 14],
    });

    L.marker([sig.lat, sig.lng], { icon })
      .addTo(trafficLayer)
      .bindPopup(`
        <div style="font-family:'Share Tech Mono',monospace;font-size:11px;color:#cce8ff;background:#0c1520;padding:10px 14px;border:1px solid #1e3050;min-width:160px;">
          <div style="color:#00d4ff;font-size:12px;margin-bottom:6px;">🚦 ${sig.road}</div>
          <div style="color:#4a6a80;font-size:9px;letter-spacing:1px;margin-bottom:4px;">${sig.city.toUpperCase()}</div>
          <div style="display:flex;align-items:center;gap:6px;">
            <div style="width:10px;height:10px;border-radius:50%;background:${col};box-shadow:0 0 6px ${col}"></div>
            <span style="color:${col};text-transform:uppercase;letter-spacing:1px;">${status} · ${countdown}s</span>
          </div>
        </div>
      `, { className:'traffic-popup' });
  });

  trafficLayer.addTo(leafMap);
}

function getMarkerIcon(v) {
  const col = v.status==='moving'?'#00e676':v.status==='idle'?'#ffd600':'#ff1744';
  const emoji = v.type==='TRUCK'?'🚛':v.type==='VAN'?'🚐':v.type==='BUS'?'🚌':v.type==='MOTORCYCLE'?'🏍':v.type==='AUTO RICKSHAW'?'🛺':'🚗';
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative; text-align:center;">
        <div style="
          font-family:'Share Tech Mono',monospace;
          font-size:9px;
          color:${col};
          text-shadow:0 0 6px ${col};
          white-space:nowrap;
          margin-bottom:2px;
          font-weight:700;
          letter-spacing:1px;
        ;background:rgba(0,0,0,0.75);padding:1px 4px;border-radius:2px;">${v.id}</div>
        <div style="
          width:22px;height:22px;
          border-radius:50%;
          background:${col};
          border:3px solid #000;
          display:flex;align-items:center;justify-content:center;
          font-size:12px;
          box-shadow:0 0 0 2px ${col}, 0 4px 12px rgba(0,0,0,0.6);
          margin: 0 auto;
          cursor:pointer;
        ">${emoji}</div>
        ${v.status==='moving'?`<div style="font-family:'Share Tech Mono',monospace;font-size:8px;color:${col};margin-top:1px;">${Math.round(v.speed)} km/h</div>`:''}
      </div>
    `,
    iconSize: [60, 40],
    iconAnchor: [30, 30],
  });
}

function updateMarkers() {
  vehicles.forEach(v => {
    const shouldShow = mapFilter==='all' || mapFilter===v.status;
    if (!shouldShow) {
      if(leafMarkers[v.id]) { leafMap.removeLayer(leafMarkers[v.id]); delete leafMarkers[v.id]; }
      return;
    }

    const pos = [v.lat, v.lng];
    if(leafMarkers[v.id]) {
      leafMarkers[v.id].setLatLng(pos);
      leafMarkers[v.id].setIcon(getMarkerIcon(v));
    } else {
      leafMarkers[v.id] = L.marker(pos, { icon: getMarkerIcon(v) }).addTo(leafMap);
      leafMarkers[v.id].on('click', () => selectV(v.id));
    }

    // Trails
    if(showTrails && v.trail.length > 1) {
      if(leafTrails[v.id]) leafMap.removeLayer(leafTrails[v.id]);
      const col = v.status==='moving'?'#00e676':v.status==='idle'?'#ffd600':'#ff1744';
      leafTrails[v.id] = L.polyline(v.trail, { color: col, weight: 2, opacity: 0.5 }).addTo(leafMap);
    } else if(!showTrails && leafTrails[v.id]) {
      leafMap.removeLayer(leafTrails[v.id]); delete leafTrails[v.id];
    }
  });
}

// =====================================================
// VEHICLES
// =====================================================
function randCity() { return CITY_NAMES[Math.floor(Math.random()*CITY_NAMES.length)]; }
function randNear(coord, range=0.5) { return coord + (Math.random()-0.5)*range; }

function initVehicles() {
  const vdata = [
    {id:'MH 12 AB 3456',type:'TRUCK',driver:'Ravi Kumar',plate:'MH 12 AB 3456',city:'Mumbai',status:'moving'},
    {id:'DL 4C AB 1234',type:'VAN',driver:'Suresh Patel',plate:'DL 4C AB 1234',city:'Delhi',status:'moving'},
    {id:'KA 05 MF 7823',type:'BUS',driver:'Amit Singh',plate:'KA 05 MF 7823',city:'Bengaluru',status:'idle'},
    {id:'TS 09 EF 4521',type:'MOTORCYCLE',driver:'Priya Sharma',plate:'TS 09 EF 4521',city:'Hyderabad',status:'moving'},
    {id:'TN 22 BH 9034',type:'SEDAN',driver:'Rajesh Nair',plate:'TN 22 BH 9034',city:'Chennai',status:'stopped'},
    {id:'WB 02 AC 6712',type:'VAN',driver:'Kavitha Reddy',plate:'WB 02 AC 6712',city:'Kolkata',status:'moving'},
    {id:'MH 14 CK 5580',type:'TRUCK',driver:'Mohan Das',plate:'MH 14 CK 5580',city:'Pune',status:'idle'},
    {id:'GJ 01 DX 2293',type:'AUTO RICKSHAW',driver:'Sunita Rao',plate:'GJ 01 DX 2293',city:'Ahmedabad',status:'moving'},
    {id:'RJ 14 GA 7741',type:'SEDAN',driver:'Arun Verma',plate:'RJ 14 GA 7741',city:'Jaipur',status:'moving'},
    {id:'UP 32 BT 1108',type:'BUS',driver:'Deepak Joshi',plate:'UP 32 BT 1108',city:'Lucknow',status:'idle'},
  ];

  vdata.forEach(v => {
    const base = INDIA_CITIES[v.city] || [20,78];
    vehicles.push({
      ...v,
      lat: randNear(base[0], 0.3),
      lng: randNear(base[1], 0.3),
      speed: v.status==='moving'?55+Math.random()*40:v.status==='idle'?Math.random()*5:0,
      heading: Math.random()*360,
      fuel: 25+Math.random()*75,
      battery: 70+Math.random()*30,
      odometer: 10000+Math.floor(Math.random()*100000),
      distance: Math.floor(Math.random()*300),
      engine: v.status!=='stopped',
      trail: [],
    });
    speedHist[v.id] = Array.from({length:20}, ()=>v.status==='moving'?55+Math.random()*40:0);
    vehicleHistory[v.id] = generateInitialHistory(v);
  });
}

function initGeofences() {
  geofences = [
    {id:'GF1',name:'Mumbai Port',type:'RESTRICTED',city:'Mumbai',color:'#ff1744'},
    {id:'GF2',name:'Delhi NCR Depot',type:'DEPOT',city:'Delhi',color:'#00d4ff'},
    {id:'GF3',name:'Bengaluru Tech Hub',type:'DELIVERY HUB',city:'Bengaluru',color:'#00e676'},
    {id:'GF4',name:'Hyderabad Toll Gate',type:'TOLL',city:'Hyderabad',color:'#ffd600'},
    {id:'GF5',name:'Chennai Port',type:'RESTRICTED',city:'Chennai',color:'#ff1744'},
  ];

  geofences.forEach(gf => {
    const base = INDIA_CITIES[gf.city] || [20,78];
    L.circle([base[0], base[1]], {
      color: gf.color,
      fillColor: gf.color,
      fillOpacity: 0.08,
      weight: 1.5,
      dashArray: '6,4',
      radius: 15000
    }).addTo(leafMap).bindTooltip(`<span style="font-family:'Share Tech Mono';font-size:10px;color:${gf.color}">${gf.name}</span>`, {
      permanent: true, direction: 'top', className: 'gf-tip'
    });
  });
}

function initAlertsData() {
  alerts = [
    {type:'crit',msg:'Speed limit exceeded (114 km/h)',vid:'TS 09 EF 4521',time:'12:34:05',read:false},
    {type:'warn',msg:'Low fuel level (18%)',vid:'MH 14 CK 5580',time:'12:28:41',read:false},
    {type:'crit',msg:'Unauthorized zone entry — Mumbai Port',vid:'MH 12 AB 3456',time:'12:15:22',read:false},
    {type:'info',msg:'Vehicle arrived at Bengaluru Tech Hub',vid:'KA 05 MF 7823',time:'11:58:10',read:true},
    {type:'warn',msg:'Engine temperature high',vid:'DL 4C AB 1234',time:'11:42:37',read:true},
    {type:'info',msg:'Route deviation detected',vid:'RJ 14 GA 7741',time:'11:30:00',read:true},
    {type:'warn',msg:'Overstay at Hyderabad Toll Gate (2h)',vid:'UP 32 BT 1108',time:'10:55:12',read:true},
  ];
}

// =====================================================
// SIMULATION
// =====================================================
function simUpdate() {
  vehicles.forEach(v => {
    if(v.status==='moving') {
      const headRad = v.heading * Math.PI/180;
      const spd = v.speed / 500000;
      v.lat += Math.cos(headRad) * spd;
      v.lng += Math.sin(headRad) * spd;

      // Bounce within India roughly
      if(v.lat < 7) { v.heading = 180-v.heading; v.lat=7; }
      if(v.lat > 35) { v.heading = 180-v.heading; v.lat=35; }
      if(v.lng < 68) { v.heading = -v.heading; v.lng=68; }
      if(v.lng > 97) { v.heading = -v.heading; v.lng=97; }

      if(Math.random()<0.04) v.heading += (Math.random()-0.5)*30;
      v.heading = ((v.heading % 360)+360)%360;

      v.speed += (Math.random()-0.5)*6;
      v.speed = Math.max(50, Math.min(120, v.speed));
      v.fuel -= 0.0008;
      v.distance += v.speed/360000;

      v.trail.push([v.lat, v.lng]);
      if(v.trail.length>25) v.trail.shift();

      speedHist[v.id].push(v.speed);
      if(speedHist[v.id].length>20) speedHist[v.id].shift();

      if(Math.random()<0.003) {
        v.status = Math.random()<0.3?'idle':'moving';
        v.speed = v.status==='moving'?55+Math.random()*40:Math.random()*5;
      }
      if(v.speed>100 && Math.random()<0.008) {
        pushAlert('crit',`Speed limit exceeded (${Math.round(v.speed)} km/h)`,v.id);
        addHistoryEvent(v.id,'SPEED ALERT',`Speed ${Math.round(v.speed)} km/h exceeded limit`,'#ff1744',v.speed,0);
      }
    }
    if(v.status==='idle') {
      v.speed = Math.random()*5;
      if(Math.random()<0.002) { v.status=Math.random()<0.5?'moving':'stopped'; v.speed=v.status==='moving'?55+Math.random()*40:0; }
    }
    if(v.fuel<12 && Math.random()<0.004) {
      pushAlert('warn',`Critical fuel level (${Math.round(v.fuel)}%)`,v.id);
      addHistoryEvent(v.id,'FUEL LOW',`Fuel at ${Math.round(v.fuel)}% — needs refuel`,'#ffd600',v.speed,0);
    }
    v.fuel = Math.max(3, v.fuel);
  });

  updateMarkers();
  renderAll();
  if(selectedV) { const sv=vehicles.find(v=>v.id===selectedV); if(sv) renderDetails(sv); }
}

// =====================================================
// RENDER
// =====================================================
function renderAll() {
  const moving=vehicles.filter(v=>v.status==='moving').length;
  const idle=vehicles.filter(v=>v.status==='idle').length;
  const stopped=vehicles.filter(v=>v.status==='stopped').length;
  const unread=alerts.filter(a=>!a.read).length;

  document.getElementById('hs-fleet').textContent=vehicles.length;
  document.getElementById('hs-moving').textContent=moving;
  document.getElementById('hs-idle').textContent=idle;
  document.getElementById('hs-stopped').textContent=stopped;
  document.getElementById('hs-alerts').textContent=unread;
  document.getElementById('fleet-badge').textContent=vehicles.length;
  document.getElementById('alert-sb-txt').textContent=unread+' ACTIVE ALERTS';
  document.getElementById('last-upd').textContent='LAST UPDATE: '+new Date().toLocaleTimeString();
  document.getElementById('gps-pct').textContent=Math.floor(97+Math.random()*3)+'%';

  renderVList();
  renderAnalytics();
}

function renderVList() {
  const search=document.getElementById('vsearch').value.toLowerCase();
  const filtered=vehicles.filter(v=>
    v.id.toLowerCase().includes(search)||
    v.driver.toLowerCase().includes(search)||
    v.city.toLowerCase().includes(search)||
    v.type.toLowerCase().includes(search)
  );

  document.getElementById('vlist').innerHTML=filtered.map(v=>`
    <div class="vcard ${v.status[0]} ${selectedV===v.id?'sel':''}" onclick="selectV('${v.id}')">
      <div class="vcard-top">
        <div>
          <div class="vcard-id">${v.id}</div>
          <div class="vcard-sub">${v.type} · ${v.city}</div>
        </div>
        <div class="spill ${v.status[0]}">${v.status}</div>
      </div>
      <div class="vcard-row">
        <div class="vm">
          <div class="vm-val" style="color:${v.status==='moving'?'var(--green)':v.status==='idle'?'var(--yellow)':'var(--red)'}">${Math.round(v.speed)}</div>
          <div class="vm-lbl">km/h</div>
        </div>
        <div class="vm">
          <div class="vm-val" style="color:${v.fuel<20?'var(--red)':v.fuel<35?'var(--yellow)':'var(--text)'}">${Math.round(v.fuel)}%</div>
          <div class="vm-lbl">fuel</div>
        </div>
        <div class="vm">
          <div class="vm-val">${Math.round(v.distance)}</div>
          <div class="vm-lbl">km</div>
        </div>
      </div>
    </div>
  `).join('');
}

function selectV(id) {
  selectedV = id;
  const v = vehicles.find(v=>v.id===id);
  if(!v) return;
  renderDetails(v);
  switchTab('details');
  leafMap.flyTo([v.lat, v.lng], 10, { duration: 1.2 });
  renderVList();
}

function renderDetails(v) {
  const fuelColor = v.fuel<20?'var(--red)':v.fuel<35?'var(--yellow)':'var(--green)';
  const sColor = v.status==='moving'?'var(--green)':v.status==='idle'?'var(--yellow)':'var(--red)';

  document.getElementById('det-panel').innerHTML=`
    <div class="det-id">${v.id}</div>
    <div class="det-sub">${v.type} · ${v.driver}</div>

    <div class="location-box">
      <div class="location-city">📍 ${v.city} Region</div>
      <div class="location-coords">${v.lat.toFixed(4)}°N, ${v.lng.toFixed(4)}°E</div>
    </div>

    <div class="det-sec">
      <div class="det-sec-ttl">Live Metrics</div>
      <div class="det-grid">
        <div class="det-cell">
          <div class="det-val" style="color:${sColor}">${Math.round(v.speed)}</div>
          <div class="det-lbl">Speed km/h</div>
        </div>
        <div class="det-cell">
          <div class="det-val">${Math.round(v.distance)}</div>
          <div class="det-lbl">Dist km Today</div>
        </div>
        <div class="det-cell">
          <div class="det-val" style="color:${fuelColor}">${Math.round(v.fuel)}%</div>
          <div class="det-lbl">Fuel Level</div>
          <div class="prog"><div class="prog-fill ${v.fuel<20?'danger':v.fuel<35?'warn':''}" style="width:${v.fuel}%"></div></div>
        </div>
        <div class="det-cell">
          <div class="det-val">${Math.round(v.battery)}%</div>
          <div class="det-lbl">Battery</div>
          <div class="prog"><div class="prog-fill" style="width:${v.battery}%"></div></div>
        </div>
      </div>
    </div>

    <div class="det-sec">
      <div class="det-sec-ttl">Speed History</div>
      <div class="speed-chart-wrap">
        <canvas id="spd-cvs" width="266" height="70"></canvas>
      </div>
    </div>

    <div class="det-sec">
      <div class="det-sec-ttl">Vehicle Info</div>
      <div class="det-grid">
        <div class="det-cell">
          <div class="det-val" style="font-size:10px">${v.plate}</div>
          <div class="det-lbl">License Plate</div>
        </div>
        <div class="det-cell">
          <div class="det-val" style="font-size:11px">${Math.round(v.odometer).toLocaleString()}</div>
          <div class="det-lbl">Odometer km</div>
        </div>

        <div class="det-cell">
          <div class="det-val spill ${v.status[0]}" style="font-size:9px;display:inline-block">${v.status.toUpperCase()}</div>
          <div class="det-lbl">Status</div>
        </div>
      </div>
    </div>

    <div class="action-row">
      <button class="abtn" onclick="centerV('${v.id}')">📍 CENTER MAP</button>
      <button class="abtn red" onclick="alertDriver('${v.id}')">⚠ ALERT DRIVER</button>
    </div>
  `;

  setTimeout(()=>drawSpdChart(v.id), 30);
}

function drawSpdChart(vid) {
  const c=document.getElementById('spd-cvs'); if(!c) return;
  const cx=c.getContext('2d');
  const W=c.offsetWidth||266, H=c.offsetHeight||70;
  c.width=W; c.height=H;
  const data=speedHist[vid]||[]; if(data.length<2) return;
  const max=Math.max(...data,1);
  cx.clearRect(0,0,W,H);
  cx.beginPath();
  data.forEach((d,i)=>{ const x=(i/(data.length-1))*W, y=H-(d/max)*(H-8)-4; i===0?cx.moveTo(x,y):cx.lineTo(x,y); });
  cx.lineTo(W,H); cx.lineTo(0,H); cx.closePath();
  cx.fillStyle='rgba(0,212,255,0.08)'; cx.fill();
  cx.beginPath();
  data.forEach((d,i)=>{ const x=(i/(data.length-1))*W, y=H-(d/max)*(H-8)-4; i===0?cx.moveTo(x,y):cx.lineTo(x,y); });
  cx.strokeStyle='#00d4ff'; cx.lineWidth=2; cx.stroke();
}

function renderAlerts() {
  document.getElementById('alerts-panel').innerHTML=alerts.map((a,i)=>`
    <div class="alert-card ${a.type}" onclick="markRead(${i})">
      <div class="alert-top">
        <div class="alert-type">${a.type==='crit'?'🔴 CRITICAL':a.type==='warn'?'🟡 WARNING':'ℹ INFO'}</div>
        <div class="alert-time">${a.time}</div>
      </div>
      <div class="alert-msg">${a.msg}</div>
      <div class="alert-vid">${a.vid}${!a.read?` · <span style="color:var(--accent)">NEW</span>`:''}</div>
      ${!a.read?'<div class="new-dot"></div>':''}
    </div>
  `).join('');
}

function markRead(i) { alerts[i].read=true; renderAlerts(); renderAll(); }

function pushAlert(type, msg, vid) {
  const t=new Date().toLocaleTimeString();
  alerts.unshift({type,msg,vid,time:t,read:false});
  if(alerts.length>25) alerts.pop();
  document.getElementById('toast-msg').textContent=`${vid} — ${msg}`;
  const toast=document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(()=>toast.classList.remove('show'),4500);
  renderAlerts(); renderAll();
}

function renderAnalytics() {
  const totalDist=vehicles.reduce((s,v)=>s+v.distance,0);
  const movingV=vehicles.filter(v=>v.status==='moving');
  const avgSpd=movingV.length?movingV.reduce((s,v)=>s+v.speed,0)/movingV.length:0;
  const avgFuel=vehicles.reduce((s,v)=>s+v.fuel,0)/vehicles.length;
  const eff=vehicles.length?vehicles.filter(v=>v.status==='moving').length/vehicles.length*100:0;

  document.getElementById('an-dist').textContent=Math.round(totalDist);
  document.getElementById('an-spd').textContent=Math.round(avgSpd);
  document.getElementById('an-fuel').textContent=Math.round(avgFuel)+'%';
  document.getElementById('an-eff').textContent=Math.round(eff)+'%';

  renderGfPanel();
}

function renderGfPanel() {
  document.getElementById('gf-list-panel').innerHTML=geofences.map(gf=>`
    <div class="gf-item">
      <div>
        <div class="gf-name">${gf.name}</div>
        <div class="gf-type">${gf.type} · ${gf.city}</div>
      </div>
      <div class="gf-dot" style="background:${gf.color};box-shadow:0 0 6px ${gf.color}"></div>
    </div>
  `).join('');
}

function buildStaticBars() {
  const hb=document.getElementById('hourly-bars');
  const now=new Date().getHours();
  for(let i=0;i<24;i++){
    const b=document.createElement('div');
    b.className='bar';
    b.style.height=(15+Math.random()*85)+'%';
    b.style.background=i===now?'var(--accent)':'var(--accent)';
    b.style.opacity=i===now?'1':'0.45';
    hb.appendChild(b);
  }
  const sb=document.getElementById('spd-dist-bars');
  ['0-20','20-40','40-60','60-80','80-100','100+'].forEach((l,i)=>{
    const b=document.createElement('div');
    b.className='bar';
    b.style.height=(20+Math.random()*80)+'%';
    b.style.background=i>=4?'var(--red)':i>=3?'var(--yellow)':'var(--accent)';
    sb.appendChild(b);
  });
}

// =====================================================
// CONTROLS
// =====================================================
function filterVehicles() { renderVList(); }

function filterMap(f) {
  mapFilter=f;
  document.querySelectorAll('.mctrl').forEach(b=>b.classList.remove('on'));
  document.getElementById('fc-'+f)?.classList.add('on');
  Object.values(leafMarkers).forEach(m=>leafMap.removeLayer(m));
  leafMarkers={};
  updateMarkers();
}

function toggleTrails() {
  showTrails=!showTrails;
  document.getElementById('fc-trails').classList.toggle('on',showTrails);
  if(!showTrails) { Object.values(leafTrails).forEach(t=>leafMap.removeLayer(t)); leafTrails={}; }
}

function toggleTrafficSignals() {
  showTrafficSignals = !showTrafficSignals;
  document.getElementById('fc-traffic').classList.toggle('on', showTrafficSignals);
  renderTrafficSignals();
}

function addHistoryEvent(vid, type, detail, color, speed, distance) {
  if(!vehicleHistory[vid]) vehicleHistory[vid]=[];
  const now=new Date();
  const v=vehicles.find(v=>v.id===vid);
  vehicleHistory[vid].unshift({
    type, detail, color, speed:Math.round(speed), distance:Math.round(distance),
    time:now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
    date:now.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}),
    lat:v?v.lat:0, lng:v?v.lng:0
  });
  if(vehicleHistory[vid].length>50) vehicleHistory[vid].pop();
}

function switchTab(n) {
  document.querySelectorAll('.tab').forEach((t,i)=>t.classList.toggle('on',['details','alerts','history','stats'][i]===n));
  document.querySelectorAll('.tab-body').forEach(b=>b.classList.toggle('on',b.id==='tb-'+n));
  if(n==='alerts') renderAlerts();
  if(n==='stats') renderAnalytics();
  if(n==='history') { populateHistorySelect(); renderHistory(); }
}

function toggleEngine(id) {
  const v=vehicles.find(v=>v.id===id);
  if(!v) return;
  v.engine=!v.engine;
  if(!v.engine) { v.status='stopped'; v.speed=0; }
  else v.status='idle';
  renderDetails(v);
  pushAlert('info',`Engine ${v.engine?'started':'stopped'} remotely`,id);
}

function centerV(id) {
  const v=vehicles.find(v=>v.id===id);
  if(v) leafMap.flyTo([v.lat,v.lng],12,{duration:1});
}

function alertDriver(id) { pushAlert('info','Driver alert sent via mobile app',id); }

function openM(id) { document.getElementById(id).classList.add('on'); }
function closeM(id) { document.getElementById(id).classList.remove('on'); }

function addVehicle() {
  const id=document.getElementById('nv-plate').value.trim()||document.getElementById('nv-id').value.trim()||'MH 00 AA 0001';
  const type=document.getElementById('nv-type').value;
  const driver=document.getElementById('nv-driver').value.trim()||'Unknown';
  const plate=document.getElementById('nv-plate').value.trim()||'XX-00-AA-0000';
  const city=document.getElementById('nv-city').value;
  const base=INDIA_CITIES[city]||[20,78];

  const finalId = plate || id;
  vehicles.push({
    id:finalId,type,driver,plate:finalId,city,status:'idle',
    lat:randNear(base[0],0.3), lng:randNear(base[1],0.3),
    speed:0, heading:Math.random()*360,
    fuel:80+Math.random()*20, battery:90+Math.random()*10,
    odometer:0, distance:0, engine:true, trail:[],
  });
  speedHist[finalId]=Array(20).fill(0); vehicleHistory[finalId]=[];
  closeM('m-addv');
  renderAll();
  pushAlert('info',`${finalId} registered to fleet`,finalId);
}

function addGeofence() {
  const name=document.getElementById('gf-name').value.trim()||'Zone '+(geofences.length+1);
  const type=document.getElementById('gf-type').value;
  const city=document.getElementById('gf-city').value;
  const cols={RESTRICTED:'#ff1744',DEPOT:'#00d4ff','DELIVERY HUB':'#00e676',TOLL:'#ffd600',PARKING:'#f5a623'};
  const color=cols[type]||'#00d4ff';
  const base=INDIA_CITIES[city]||[20,78];
  geofences.push({id:'GF'+(geofences.length+1),name,type,city,color});
  L.circle([base[0],base[1]],{color,fillColor:color,fillOpacity:0.08,weight:1.5,dashArray:'6,4',radius:15000})
    .addTo(leafMap)
    .bindTooltip(`<span style="font-family:'Share Tech Mono';font-size:10px;color:${color}">${name}</span>`,{permanent:true,direction:'top'});
  closeM('m-gf');
  pushAlert('info',`Geofence "${name}" created in ${city}`,'-');
  renderGfPanel();
}

function doExport() {
  const header='ID,Type,Driver,Plate,City,Status,Speed,Fuel,Distance,Lat,Lng\n';
  const rows=vehicles.map(v=>`${v.id},${v.type},${v.driver},${v.plate},${v.city},${v.status},${Math.round(v.speed)},${Math.round(v.fuel)}%,${Math.round(v.distance)}km,${v.lat.toFixed(4)},${v.lng.toFixed(4)}`).join('\n');
  const blob=new Blob([header+rows],{type:'text/csv'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download=`nextrack-india-${new Date().toISOString().slice(0,10)}.csv`; a.click();
}

// Clock
function updateClock() {
  const now=new Date();
  document.getElementById('clock').textContent=now.toLocaleTimeString('en-IN',{hour12:false});
  document.getElementById('clockdate').textContent=now.toLocaleDateString('en-IN',{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
}

// Close modals on overlay click
document.querySelectorAll('.modal-ov').forEach(m=>{
  m.addEventListener('click',e=>{ if(e.target===m) m.classList.remove('on'); });
});

// Start on home page
goTo('home');