const express = require('express');
const multer = require('multer');
const mysql = require('mysql2');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const { S3Client } = require("@aws-sdk/client-s3");
const multerS3 = require('multer-s3');

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.use('/upload', express.static('upload'));

app.use(session({
    secret: 'mini-cloud-secret-afrijal',
    resave: false,
    saveUninitialized: true
}));

// --- 1. KONEKSI AMAZON RDS ---
const db = mysql.createConnection({
    host: 'mini-cloud-db.cjq8y2gistsc.ap-southeast-3.rds.amazonaws.com', 
    user: 'admin',
    password: 'PASSWORD_DATABASE', 
    database: 'cloud_storage_db', 
    port: 3306,
    connectTimeout: 20000 
});

db.connect((err) => {
    if (err) {
        console.error('Koneksi RDS Gagal: ' + err.message);
    } else {
        console.log('Berhasil Terhubung ke Amazon RDS!');
    }
});

// --- 2. KONFIGURASI AMAZON S3 ---
const s3 = new S3Client({
    region: "ap-southeast-3", 
    credentials: {
        accessKeyId: "YOUR_AWS_ACCESS_KEY", // <--- SENSOR UNTUK KEAMANAN
        secretAccessKey: "YOUR_AWS_SECRET_KEY" // <--- SENSOR UNTUK KEAMANAN
    }
});

const uploadS3 = multer({
    storage: multerS3({
        s3: s3,
        bucket: 'mini-drive-152022052',
        acl: 'public-read',
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: function (req, file, cb) {
            cb(null, Date.now().toString() + '-' + file.originalname);
        }
    })
});

// --- SELEBIHNYA KODE TETAP SAMA ---
// (Lanjutkan dengan routes Auth, Dashboard, dan CRUD kamu)

app.listen(3000, () => console.log('Aplikasi Mini Cloud berjalan di port 3000'));