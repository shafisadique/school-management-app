const axios = require('axios');

class WhatsAppService {
    constructor() {
        this.authkey = '485456AZV3pf8di6971db41P1'; // Your MSG91 authkey
        this.integratedNumber = '916200422830'; // Your WhatsApp business number
        this.apiUrl = 'https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/';
        this.namespace = '188e31b2_1263_4796_b81b_735ee544ed83';
    }

    /**
     * Send fee reminder to parent
     */
    async sendFeeReminder(studentData) {
        const payload = {
            integrated_number: this.integratedNumber,
            content_type: "template",
            payload: {
                messaging_product: "whatsapp",
                type: "template",
                template: {
                    name: "fee_reminder", // Use fee_reminder template
                    language: {
                        code: "en", // Note: "en" not "en_US" for this template
                        policy: "deterministic"
                    },
                    namespace: this.namespace,
                    to_and_components: [
                        {
                            to: [studentData.parentPhone],
                            components: {
                                body_1: { type: "text", value: studentData.studentName },
                                body_2: { type: "text", value: studentData.className },
                                body_3: { type: "text", value: `₹${studentData.feeAmount}` },
                                body_4: { type: "text", value: studentData.dueDate },
                                body_5: { type: "text", value: studentData.invoiceNumber || "" }
                            }
                        }
                    ]
                }
            }
        };

        return this._sendMessage(payload, `Fee reminder for ${studentData.studentName}`);
    }

    /**
     * Send admission confirmation
     */
    async sendAdmissionConfirmation(parentPhone, studentName, className, admissionDate) {
        const payload = {
            integrated_number: this.integratedNumber,
            content_type: "template",
            payload: {
                messaging_product: "whatsapp",
                type: "template",
                template: {
                    name: "school_onboarding_utility",
                    language: {
                        code: "en_US",
                        policy: "deterministic"
                    },
                    namespace: this.namespace,
                    to_and_components: [
                        {
                            to: [parentPhone],
                            components: {
                                body_1: { type: "text", value: studentName },
                                body_2: { type: "text", value: className },
                                body_3: { type: "text", value: admissionDate }
                            }
                        }
                    ]
                }
            }
        };

        return this._sendMessage(payload, `Admission confirmation for ${studentName}`);
    }

    /**
     * Send exam schedule
     */
    async sendExamSchedule(parentPhone, studentName, examName, examDate, timing) {
        const payload = {
            integrated_number: this.integratedNumber,
            content_type: "template",
            payload: {
                messaging_product: "whatsapp",
                type: "template",
                template: {
                    name: "school_utility",
                    language: {
                        code: "en_US",
                        policy: "deterministic"
                    },
                    namespace: this.namespace,
                    to_and_components: [
                        {
                            to: [parentPhone],
                            components: {
                                body_1: { type: "text", value: studentName },
                                body_2: { type: "text", value: examName },
                                body_3: { type: "text", value: examDate },
                                body_4: { type: "text", value: timing }
                            }
                        }
                    ]
                }
            }
        };

        return this._sendMessage(payload, `Exam schedule for ${studentName}`);
    }

    /**
     * Send attendance alert
     */
    async sendAttendanceAlert(parentPhone, studentName, className, attendanceDate, status) {
        const payload = {
            integrated_number: this.integratedNumber,
            content_type: "template",
            payload: {
                messaging_product: "whatsapp",
                type: "template",
                template: {
                    name: "school_utility",
                    language: {
                        code: "en_US",
                        policy: "deterministic"
                    },
                    namespace: this.namespace,
                    to_and_components: [
                        {
                            to: [parentPhone],
                            components: {
                                body_1: { type: "text", value: studentName },
                                body_2: { type: "text", value: className },
                                body_3: { type: "text", value: attendanceDate },
                                body_4: { type: "text", value: status }
                            }
                        }
                    ]
                }
            }
        };

        return this._sendMessage(payload, `Attendance alert for ${studentName}`);
    }

    /**
     * Check message delivery status
     */
    async checkDeliveryStatus(requestId) {
        try {
            const response = await axios.get(
                `https://api.msg91.com/api/v5/whatsapp/requests/${requestId}/logs`,
                {
                    headers: {
                        'authkey': this.authkey
                    }
                }
            );
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data || error.message
            };
        }
    }

    /**
     * Check WhatsApp balance
     */
    async checkBalance() {
        try {
            const response = await axios.get(
                `https://control.msg91.com/api/balance.php?authkey=${this.authkey}&type=106`
            );
            return {
                success: true,
                balance: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Internal method to send message
     */
    async _sendMessage(payload, description) {
        const headers = {
            'Content-Type': 'application/json',
            'authkey': this.authkey
        };

        try {
            console.log(`📤 Sending: ${description}`);
            console.log(`📱 To: ${payload.payload.template.to_and_components[0].to[0]}`);
            
            const response = await axios.post(this.apiUrl, payload, { headers });
            
            console.log(`✅ Request ID: ${response.data.request_id}`);
            
            return {
                success: true,
                requestId: response.data.request_id,
                message: response.data.data,
                fullResponse: response.data
            };
        } catch (error) {
            console.error(`❌ Failed to send ${description}:`);
            
            if (error.response) {
                console.error(`Status: ${error.response.status}`);
                console.error(`Error: ${JSON.stringify(error.response.data, null, 2)}`);
                
                return {
                    success: false,
                    status: error.response.status,
                    error: error.response.data,
                    message: error.response.data?.message || 'Unknown error'
                };
            } else {
                console.error(`Error: ${error.message}`);
                return {
                    success: false,
                    error: error.message
                };
            }
        }
    }
}

module.exports = WhatsAppService;