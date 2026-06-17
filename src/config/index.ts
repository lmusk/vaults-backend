import nodemailer from 'nodemailer';
export const superPermissionId = '650de5ed31377e309497296d';
export const superAdminId = '64e2c5dc679012e713e9564e';
export const customerPermissionId = '650de5ed31377e309497296e';
export const wangPlayerId = '66601f3c97f3b0d8809283b8';

export const transporterEmail = nodemailer.createTransport({
  host: 'smtp.gmail.com', // Replace with your SMTP server  
  port: 587, // Replace with your SMTP server port (587 for TLS)  
  secure: false, // Set true for port 465, false for other ports  
  auth: {
    user: process.env.SMTP_USERNAME, // Your SMTP username  
    pass: process.env.SMTP_PASSWORD, // Your SMTP password  
  },
  tls: {
    ciphers: 'SSLv3'
  },
  debug: true
});