// // seedSuperAdmin.js
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// require('dotenv').config();

// const SuperUser = require('./models/superuser');

// const seedSuperAdmin = async () => {
//   try {
//     // Connect to MongoDB
//     await mongoose.connect(process.env.MONGODB_URI);
//     console.log('Connected to MongoDB');

//     // Check if super admin already exists
//     const existingAdmin = await SuperUser.findOne({ 
//       $or: [
//         { email: '1234sadique1234@gmail.com' },
//         { username: 'Patanahiwipro@123' }
//       ]
//     });

//     if (existingAdmin) {
//       console.log('Super admin already exists!');
//       console.log('Email:', existingAdmin.email);
//       console.log('Username:', existingAdmin.username);
//       process.exit(0);
//     }

//     // Create super admin
//     const superAdmin = new SuperUser({
//       name: 'Super Admin',
//       username: 'superadmin',
//       email: 'super@admin.com',
//       password: 'SuperAdmin123!', // Change this to a strong password
//       role: 'superadmin'
//     });

//     await superAdmin.save();
//     console.log('✅ Super admin created successfully!');
//     console.log('📧 Email:', superAdmin.email);
//     console.log('👤 Username:', superAdmin.username);
//     console.log('🔑 Password: SuperAdmin123!'); // Change this
//     console.log('⚠️  Change the password immediately after first login!');

//   } catch (error) {
//     console.error('❌ Error creating super admin:', error);
//   } finally {
//     await mongoose.disconnect();
//     process.exit(0);
//   }
// };

// seedSuperAdmin();
// test-fee-reminder.js
const axios = require('axios');

// ── CONFIG ──
const AUTH_KEY = '475083AxuaLucZ68ff1d60P1';           // tumhara real authkey
const INTEGRATED_NUMBER = '15558386376';               // Connected + High quality wala number
const TEMPLATE_NAME = 'fee_reminder';                   // exact name dashboard se

// ── TEST DATA ── (ek real phone number daal do jo WhatsApp pe active hai)
const testRecipients = [
  {
    phone: '7277248251',           // ← yahan apna ya test number daal do (91 prefix mat daalna)
    studentName: 'Shafi',
    month: 'February 2026',
    totalAmount: '600',
    dueDate: '10 February 2026',
    tuitionFee: '600',
    developmentFee: '0',
    otherCharges: '0',
    grandTotal: '600',
    accountsPhone: '9876543210',
    email: 'munnaartdesigner123@gmail.com'
  }
];

// ── BUILD PAYLOAD ── (header_1 hata diya, sirf body_1 to body_10)
const toAndComponents = testRecipients.map(recipient => {
  let phone = recipient.phone.trim().replace(/\D/g, '');

  if (phone.length !== 10) {
    console.log(`Invalid phone skipped: ${phone}`);
    return null;
  }

  return {
    to: ['91' + phone],  // array format (mandatory for bulk API)

    components: {
      // HEADER NAHI BHEJ RAHE (template mein nahi hai to error aayega agar bheja)
      // header_1: { type: "text", value: "Rainbow Public School" },  ← COMMENT/REMOVE

      body_1: { type: "text", value: recipient.studentName },
      body_2: { type: "text", value: recipient.month },
      body_3: { type: "text", value: recipient.totalAmount },
      body_4: { type: "text", value: recipient.dueDate },
      body_5: { type: "text", value: recipient.tuitionFee },
      body_6: { type: "text", value: recipient.developmentFee },
      body_7: { type: "text", value: recipient.otherCharges },
      body_8: { type: "text", value: recipient.grandTotal },
      body_9: { type: "text", value: recipient.accountsPhone },
      body_10: { type: "text", value: recipient.email },
      body_11: { type: "text", value: "0" }
    }
  };
}).filter(Boolean);

if (toAndComponents.length === 0) {
  console.log('No valid recipients found.');
  process.exit(1);
}

// ── FINAL PAYLOAD ──
const payload = {
  integrated_number: INTEGRATED_NUMBER,
  content_type: "template",
  payload: {
    messaging_product: "whatsapp",
    type: "template",
    template: {
      name: TEMPLATE_NAME,
      language: {
        code: "En",                 // dashboard mein "En" tha → capital E
        policy: "deterministic"
      },
      to_and_components: toAndComponents
    }
  }
};

// ── SEND FUNCTION ──
async function sendTestReminder() {
  console.log('Sending to:', toAndComponents.map(item => item.to));

  try {
    const response = await axios.post(
      'https://control.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/',
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'authkey': AUTH_KEY
        }
      }
    );

    console.log('✅ SUCCESS! Full Response:');
    console.log(JSON.stringify(response.data, null, 2));

  } catch (error) {
    console.error('❌ ERROR:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Response Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Error:', error.message);
    }
  }
}

// Run karo
sendTestReminder();