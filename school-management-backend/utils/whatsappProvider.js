const axios = require('axios');

const sendWhatsAppTemplate = async (to, templateName, variables) => {
  try {
    const payload = {
      sender: process.env.MSG91_WHATSAPP_SENDER, // e.g., 916200422830
      recipient: to, // parent phone with country code, no +
      template_id: templateName, // e.g., 'fee_reminder_school'
      variables: variables.join('|'), // MSG91 wants pipe-separated
      type: 'template'
    };

    const response = await axios.post(
      'https://api.msg91.com/api/v5/whatsapp/send',
      payload,
      {
        headers: {
          'authkey': process.env.MSG91_AUTH_KEY,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    return {
      success: true,
      requestId: response.data.request_id || response.data.message_id || null,
      raw: response.data
    };
  } catch (error) {
    console.error('WhatsApp send error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data || error.message || 'Unknown error'
    };
  }
};

module.exports = { sendWhatsAppTemplate };