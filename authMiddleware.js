const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token não informado.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (_error) {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }
}

function requireSecretary(req, res, next) {
  if (req.user.role !== 'secretary') {
    return res.status(403).json({ message: 'Acesso permitido apenas para secretários.' });
  }
  next();
}

module.exports = { authMiddleware, requireSecretary };
