import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Check, X, Crown, Zap, ArrowRight, Shield, Loader2 } from 'lucide-react';

export default function Pricing() {
  const { user, isAuthenticated, isPremium, upgradeToPremium } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [scriptLoaded, setScriptLoaded] = useState(false);

  // Dynamically load Razorpay SDK
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setError('Failed to load payment gateway. Please check your connection.');
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const handleUpgrade = async (amount) => {
    if (!isAuthenticated) { navigate('/signup'); return; }
    if (!scriptLoaded) { setError('Payment system is initializing. Please wait a moment.'); return; }
    
    setLoading(true);
    setError('');

    try {
      const MONGODB_SERVER_URL = import.meta.env.VITE_MONGODB_SERVER_URL || 'http://localhost:5000';

      // 1. Create order on secure Express backend
      const orderRes = await fetch(`${MONGODB_SERVER_URL}/api/payment/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }) // amount in INR
      });
      
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Failed to create payment order');

      // 2. Open Razorpay Checkout Modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_mock1234567890', 
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'PaperVault Premium',
        description: 'Upgrade your exam preparation',
        order_id: orderData.id,
        handler: async function (response) {
          try {
            // 3. Verify signature securely on Express backend
            const verifyRes = await fetch(`${MONGODB_SERVER_URL}/api/payment/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature
              })
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed');

            // 4. If secure backend says success, upgrade the user in Firestore!
            if (verifyData.success) {
              await upgradeToPremium();
              navigate('/dashboard');
            }
          } catch (err) {
            setError(err.message || 'Payment verification failed. If money was deducted, contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#4f46e5' } // Tailwind Primary 600
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        setError(`Payment failed: ${response.error.description}`);
      });
      razorpay.open();

    } catch (err) {
      setError(err.message || 'Something went wrong initiating the payment.');
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '₹0',
      period: 'forever',
      desc: 'Perfect for getting started with exam prep',
      cta: isPremium ? 'Current: Premium' : 'Your Current Plan',
      disabled: true,
      highlight: false,
      features: [
        { text: 'Browse all question papers', included: true },
        { text: 'View & download PDFs', included: true },
        { text: 'Basic study planner', included: true },
        { text: 'Up to 3 active study plans', included: true },
        { text: 'Word document downloads', included: false },
        { text: 'Advanced planner analytics', included: false },
        { text: 'Ad-free experience', included: false },
      ],
    },
    {
      name: 'Premium',
      price: '₹49',
      period: '/month',
      amountValue: 49,
      desc: 'Unlock the full power of PaperVault',
      cta: isPremium ? 'Active Plan ✓' : 'Upgrade Now (UPI)',
      disabled: isPremium,
      highlight: true,
      badge: 'MOST POPULAR',
      features: [
        { text: 'Everything in Free', included: true },
        { text: 'Unlimited Word downloads', included: true },
        { text: 'Unlimited study plans', included: true },
        { text: 'Advanced planner analytics', included: true },
        { text: 'Ad-free experience', included: true },
        { text: 'Priority support', included: true },
        { text: 'Early access to new features', included: true },
      ],
    },
    {
      name: 'Premium Quarterly',
      price: '₹99',
      period: '/quarter',
      amountValue: 99,
      desc: 'Save 33% with quarterly billing',
      cta: isPremium ? 'Active Plan ✓' : 'Upgrade & Save (UPI)',
      disabled: isPremium,
      highlight: false,
      badge: 'BEST VALUE',
      features: [
        { text: 'Everything in Premium', included: true },
        { text: '33% savings vs monthly', included: true },
        { text: 'Unlimited Word downloads', included: true },
        { text: 'Unlimited study plans', included: true },
        { text: 'Advanced planner analytics', included: true },
        { text: 'Ad-free experience', included: true },
        { text: 'Priority support', included: true },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 text-primary-600 text-sm font-semibold rounded-full mb-4">
            <Zap className="w-3.5 h-3.5" /> Simple Pricing
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">Choose your plan</h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">Start free and upgrade when you need more. No hidden fees.</p>
        </div>

        {error && (
          <div className="max-w-xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 text-center font-medium shadow-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, i) => (
            <div key={i} className={`relative flex flex-col rounded-3xl border-2 p-7 transition-all duration-300
              ${plan.highlight ? 'border-primary-500 bg-white shadow-xl shadow-primary-500/10 scale-[1.02]' : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg'}`}>
              {plan.badge && (
                <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-xs font-bold rounded-full whitespace-nowrap ${plan.highlight ? 'bg-gradient-to-r from-primary-600 to-violet-600 text-white' : 'bg-emerald-500 text-white'}`}>
                  {plan.badge}
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{plan.desc}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">{plan.price}</span>
                  <span className="text-sm text-slate-500">{plan.period}</span>
                </div>
              </div>
              <ul className="space-y-3 flex-1 mb-7">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2.5">
                    {f.included ? (
                      <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />
                    )}
                    <span className={`text-sm ${f.included ? 'text-slate-700' : 'text-slate-400'}`}>{f.text}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleUpgrade(plan.amountValue)}
                disabled={plan.disabled || loading}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-all
                  ${plan.highlight && !plan.disabled
                    ? 'bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white shadow-lg shadow-primary-500/25 disabled:opacity-70'
                    : plan.disabled
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-70'
                  }`}
              >
                {loading && !plan.disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        <div className="text-center mt-14">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm text-slate-500">
            <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Secure <strong>UPI Payments</strong> · Cancel anytime · Instant activation via Razorpay</span>
          </div>
        </div>
      </div>
    </div>
  );
}
