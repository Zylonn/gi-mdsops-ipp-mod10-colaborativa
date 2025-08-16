const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'secret';
const VULNERABLE = process.env.VULNERABLE === '1';

// --- helpers ---
function decodePart(b64) {
  try { return JSON.parse(Buffer.from(b64, 'base64url').toString('utf8')); }
  catch { return null; }
} 

// middleware (seguro): verifica firma HS256
function authSecure(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    const payload = jwt.verify(token, SECRET, { algorithms: ['HS256'] });
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Token inválido', detail: e.message });
  }
}

// middleware (vulnerable): NO verifica firma (acepta alg=none)
function authVulnerable(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  const [h, p] = token.split('.');
  const header = decodePart(h) || {};
  const payload = decodePart(p) || {};
  // No se comprueba la firma -> cualquier modificación del payload se acepta
  req.user = payload;
  req.jwtHeader = header;
  return next();
}

const auth = VULNERABLE ? authVulnerable : authSecure;

// --- endpoints ---

// Login de ejemplo: emite token HS256
app.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (username === 'admin' && password === 'admin') {
    const token = jwt.sign({ sub: username, role: 'admin' }, SECRET, {
      algorithm: 'HS256',
      expiresIn: '5m'
    });
    return res.json({ token });
  }

  if (username === 'user' && password === 'password') {
    const token = jwt.sign({ sub: username, role: 'user' }, SECRET, {
      algorithm: 'HS256',
      expiresIn: '5m'
    });
    return res.json({ token });
  }

  return res.status(401).json({ error: 'Credenciales inválidas' });
});

// Analizar un token sin verificar firma (solo decodifica header/payload)
app.get('/token/inspect', (req, res) => {
  const token = req.query.token || '';
  if (!token) return res.status(400).json({ error: 'Proporcione ?token=' });

  const [h, p, s] = token.split('.');
  return res.json({
    header: decodePart(h),
    payload: decodePart(p),
    signatureLength: (s || '').length
  });
});

// Rutas protegidas
app.get('/whoami', auth, (req, res) => res.json({ user: req.user }));

app.get('/admin', auth, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado (se requiere rol admin)' });
  }
  return res.json({ ok: true, message: 'Bienvenido Admin' });
});

app.listen(PORT, () =>
  console.log(`Mini-lab en http://localhost:${PORT} | vulnerable=${VULNERABLE}`)
);


