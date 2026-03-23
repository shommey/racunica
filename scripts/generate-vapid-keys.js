#!/usr/bin/env node

import webPush from 'web-push';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Generating VAPID keys...');

const vapidKeys = webPush.generateVAPIDKeys();

console.log('VAPID keys generated successfully!');
console.log('\nPublic Key:', vapidKeys.publicKey);
console.log('\nPrivate Key:', vapidKeys.privateKey);

// Check if .env file exists
const envPath = path.join(path.dirname(__dirname), '.env');
const envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

// Prepare new environment variables
const newEnvVars = `
# Web Push Notification VAPID Keys
WEB_PUSH_EMAIL=your-email@example.com
WEB_PUSH_PRIVATE_KEY=${vapidKeys.privateKey}
NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY=${vapidKeys.publicKey}
`;

// Check if VAPID keys already exist in .env
if (envContent.includes('WEB_PUSH_PRIVATE_KEY') || envContent.includes('NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY')) {
  console.log('\nVAPID keys already exist in .env file.');
  console.log('If you want to replace them, please manually update the following variables in your .env file:');
  console.log(newEnvVars);
} else {
  // Append to existing .env file
  fs.appendFileSync(envPath, newEnvVars);
  console.log('\nVAPID keys have been added to your .env file.');
  console.log('\nImportant: Please update WEB_PUSH_EMAIL in your .env file with your actual email address.');
}

console.log('\nNext steps:');
console.log('1. Update WEB_PUSH_EMAIL in .env with your contact email');
console.log('2. Make sure .env is in your .gitignore file');
console.log('3. Add these same variables to your production environment');