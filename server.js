const express = require('express');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

const app = express();

// Remplace par l'IP locale de ton PC
const LOCAL_IP = '192.168.1.157';

// Dossier contenant les fichiers
const uploadDir = path.join(__dirname, 'uploads');

// -------------------------
// Page d'accueil avec QR code
// -------------------------
app.get('/', async (req, res) => {
  const url = `http://${LOCAL_IP}:3000/files`; // QR code vers les fichiers
  const qrCodeDataURL = await QRCode.toDataURL(url);

  res.send(`
    <h1>Bienvenue sur l'affichage syndical numérique</h1>
    <h2>Flashez ce QR code pour accéder aux documents :</h2>
    <img src="${qrCodeDataURL}" alt="QR Code" style="width:300px;height:300px;">
    <p>Ou accédez directement à l'adresse : <a href="${url}">${url}</a></p>
  `);
});

// -------------------------
// Lister tous les fichiers
// -------------------------
app.get('/files', (req, res) => {
  if (!fs.existsSync(uploadDir)) {
    return res.status(500).send('❌ Dossier uploads introuvable !');
  }
  const files = fs.readdirSync(uploadDir);
  if (files.length === 0) {
    return res.send('<h1>Aucun fichier disponible</h1>');
  }

  const links = files.map(f => `<li><a href="/files/${encodeURIComponent(f)}" target="_blank">${f}</a></li>`).join('');
  res.send(`
    <h1>Documents disponibles</h1>
    <ul>${links}</ul>
  `);
});

// -------------------------
// Afficher un fichier spécifique
// -------------------------
app.get('/files/:filename', (req, res) => {
  const filePath = path.join(uploadDir, req.params.filename);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('❌ Fichier introuvable');
  }
});

// -------------------------
// Lancer le serveur
// -------------------------
app.listen(3000, '0.0.0.0', () => {
  console.log(`✅ Serveur démarré sur http://${LOCAL_IP}:3000`);
});
