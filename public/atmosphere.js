(() => {
  const $ = (id) => document.getElementById(id);
  const status = (message, connected = false) => {
    const el = $('atmoStatus');
    if (!el) return;
    el.textContent = message;
    el.style.color = connected ? '#8bd49a' : '#f0a0a0';
  };

  const baseInput = $('atmoUrl');
  if (!baseInput) return;
  if (!baseInput.value) baseInput.value = window.location.origin;

  let connected = false;

  async function request(path, method = 'GET', body = null) {
    const base = baseInput.value.trim().replace(/\/$/, '');
    if (!base) throw new Error('Enter the Atmosphere server address.');
    const response = await fetch(base + path, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const raw = await response.text();
    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { error: raw }; }
    if (!response.ok) {
      throw new Error(data.error || data.message || ('Atmosphere returned HTTP ' + response.status));
    }
    return data;
  }

  function showState(data) {
    const state = data?.state || data || {};
    const color = state.color || $('atmoColor').value;
    if (/^#[0-9a-f]{6}$/i.test(color)) $('atmoColor').value = color;
    const brightness = Number(state.brightness);
    if (Number.isFinite(brightness)) {
      $('atmoBrightness').value = String(Math.max(0, Math.min(255, brightness)));
      $('atmoBrightnessValue').textContent = $('atmoBrightness').value;
    }
    connected = true;
    status('CONNECTED · ' + (state.protocol || 'Atmosphere'), true);
  }

  async function connect() {
    status('CONNECTING…');
    const pin = $('atmoPin').value;
    if (!pin) throw new Error('Enter the Atmosphere staff PIN.');
    await request('/api/status');
    await request('/api/admin/login', 'POST', { pin });
    const state = await request('/api/admin/status');
    $('atmoPin').value = '';
    showState(state);
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  async function apply() {
    if (!connected) throw new Error('Connect to Atmosphere first.');
    const color = $('atmoColor').value;
    const [red, green, blue] = hexToRgb(color);
    const brightness = Number($('atmoBrightness').value);
    const effect = Number($('atmoEffect').value);
    const effectLabel = ({ 1: 'Solid', 2: 'Slow pulse', 3: 'Gentle fade' })[effect] || 'Solid';
    const result = await request('/api/admin/lighting', 'POST', {
      color,
      brightness,
      effect,
      effectLabel,
      videoCue: 0,
      channels: [red, green, blue, brightness, 0, effect]
    });
    showState(result);
  }

  $('atmoConnect').addEventListener('click', async () => {
    try { await connect(); }
    catch (error) { connected = false; status('CONNECTION FAILED'); window.alert(error.message); }
  });

  $('atmoBrightness').addEventListener('input', () => {
    $('atmoBrightnessValue').textContent = $('atmoBrightness').value;
  });

  $('atmoApply').addEventListener('click', async () => {
    try { await apply(); }
    catch (error) { status('NOT CONNECTED'); window.alert(error.message); }
  });

  $('atmoBlackout').addEventListener('click', async () => {
    try {
      if (!connected) throw new Error('Connect to Atmosphere first.');
      const result = await request('/api/admin/lighting', 'POST', { blackout: true });
      showState(result);
    } catch (error) {
      status('BLACKOUT FAILED');
      window.alert(error.message);
    }
  });

  // Reuse an existing staff session after refreshing the controller page.
  request('/api/admin/status').then(showState).catch(() => {
    status('DISCONNECTED');
  });
})();
