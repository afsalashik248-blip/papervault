import StaticPage from '../components/StaticPage';
export default function PrivacyPolicy() {
  return (
    <StaticPage title="Privacy Policy">
      <p>Last updated: October 2023</p>
      <h3>1. Information We Collect</h3>
      <p>We collect information you provide directly to us, such as your name, email address, and profile picture when you sign in via Google Auth. We also store the study plans you create.</p>
      <h3>2. How We Use Information</h3>
      <p>We use the information we collect to provide, maintain, and improve our services, including the study planner and question vault functionality.</p>
      <h3>3. Data Security</h3>
      <p>We implement strict security measures including cryptographic hashing for payments and sanitized database inputs to prevent XSS attacks and maintain the safety of your personal information.</p>
    </StaticPage>
  );
}
