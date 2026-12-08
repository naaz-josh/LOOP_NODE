export const smsSender = {
  async sendOtp(phone: string, code: string): Promise<void> {
    console.log(`OTP for ${phone}: ${code}`);
  },
};
