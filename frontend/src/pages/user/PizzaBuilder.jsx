import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../../components/Alert.jsx';
import LoadingButton from '../../components/LoadingButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import api from '../../api/axios.js';

const STEPS = [
  { id: 1, name: 'Base', icon: '🍕' },
  { id: 2, name: 'Sauce', icon: '🍅' },
  { id: 3, name: 'Cheese', icon: '🧀' },
  { id: 4, name: 'Veggies', icon: '🥬' },
  { id: 5, name: 'Review', icon: '✓' },
];

const BASES = ['Thin Crust', 'Cheese Burst', 'Hand Tossed', 'Whole Wheat', 'Crispy Thin'];
const SAUCES = ['Classic Tomato', 'Pesto', 'Barbecue', 'Spicy Arrabbiata', 'White Garlic'];
const CHEESES = ['Mozzarella', 'Cheddar', 'Parmesan', 'Vegan Cheese', 'Feta'];
const VEGGIES = ['Onion', 'Capsicum', 'Mushroom', 'Olives', 'Corn', 'Jalapeno'];
const PRICES = {
  bases: { 'Thin Crust': 299, 'Cheese Burst': 399, 'Hand Tossed': 349, 'Whole Wheat': 329, 'Crispy Thin': 319 },
  sauces: { 'Classic Tomato': 0, 'Pesto': 50, 'Barbecue': 50, 'Spicy Arrabbiata': 50, 'White Garlic': 50 },
  cheeses: { 'Mozzarella': 0, 'Cheddar': 30, 'Parmesan': 40, 'Vegan Cheese': 60, 'Feta': 50 },
  veggies: { 'Onion': 0, 'Capsicum': 20, 'Mushroom': 30, 'Olives': 40, 'Corn': 20, 'Jalapeno': 0 },
};

const Stepper = ({ steps, currentStep }) => {
  return (
    <div className="mb-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold transition-all ${
                currentStep >= step.id
                  ? 'bg-orange-500 text-white'
                  : 'border-2 border-stone-300 bg-white text-stone-600'
              }`}
            >
              {step.icon}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-stone-900">{step.name}</p>
              <p className="text-xs text-stone-500">Step {step.id}</p>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`hidden h-1 w-8 md:block ${
                  currentStep > step.id ? 'bg-orange-500' : 'bg-stone-300'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const OptionGrid = ({ options, selectedValue, onSelect, isDynamic = false }) => {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onSelect(option)}
          className={`rounded-lg border-2 p-4 text-left transition-all ${
            selectedValue === option
              ? 'border-orange-500 bg-orange-50'
              : 'border-stone-200 bg-white hover:border-orange-300'
          }`}
        >
          <p className="font-semibold text-stone-900">{option}</p>
          {isDynamic && PRICES.veggies[option] > 0 && (
            <p className="text-sm text-orange-600">+Rs. {PRICES.veggies[option]}</p>
          )}
        </button>
      ))}
    </div>
  );
};

const PizzaBuilder = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState({
    pizzaBase: BASES[0],
    sauce: SAUCES[0],
    cheese: CHEESES[0],
    veggies: [],
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('pizzaBuilder');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setForm(parsed.form || form);
        setCurrentStep(parsed.step || 1);
      } catch (e) {
        console.error('Failed to load saved state:', e);
      }
    }
  }, []);

  // Save to localStorage whenever form or step changes
  useEffect(() => {
    localStorage.setItem('pizzaBuilder', JSON.stringify({ form, step: currentStep }));
  }, [form, currentStep]);

  const calculateTotal = () => {
    let total = PRICES.bases[form.pizzaBase] || 0;
    total += PRICES.sauces[form.sauce] || 0;
    total += PRICES.cheeses[form.cheese] || 0;
    total += form.veggies.reduce((sum, veggie) => sum + (PRICES.veggies[veggie] || 0), 0);
    return total;
  };

  const validateStep = (step) => {
    const newErrors = {};
    switch (step) {
      case 1:
        if (!form.pizzaBase) newErrors.pizzaBase = 'Please select a base';
        break;
      case 2:
        if (!form.sauce) newErrors.sauce = 'Please select a sauce';
        break;
      case 3:
        if (!form.cheese) newErrors.cheese = 'Please select a cheese';
        break;
      case 4:
        // Veggies can be empty
        break;
      default:
        break;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep) && currentStep < 5) {
      setCurrentStep(currentStep + 1);
      setMessage('');
      setError('');
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setMessage('');
      setError('');
    }
  };

  const toggleVeggie = (veggie) => {
    const exists = form.veggies.includes(veggie);
    setForm({
      ...form,
      veggies: exists
        ? form.veggies.filter((item) => item !== veggie)
        : [...form.veggies, veggie],
    });
  };

  const createOrder = async ({ amountPaid, razorpayOrderId, razorpayPaymentId }) => {
    const { data } = await api.post('/orders', {
      ...form,
      amount: amountPaid,
      paymentStatus: 'Paid',
      razorpayOrderId,
      razorpayPaymentId,
    });

    return data?.order;
  };

  const handlePayNow = async () => {
    if (!validateStep(4)) return;

    setLoading(true);
    setMessage('');
    setError('');

    try {
      const amount = calculateTotal();

      // DEBUG: auth + headers before create-order
      try {
        const localKeys = Object.keys(localStorage || {});
        const token = localStorage.getItem('pizzaToken');
      console.log('[Razorpay DEBUG] localStorage keys:', localKeys);
        console.log('[Razorpay DEBUG] pizzaToken:', token);
        if (!token) console.log('JWT TOKEN NOT FOUND IN LOCAL STORAGE');
        console.log('[Razorpay DEBUG] Authorization header:', token ? `Bearer ${token}` : '(missing)');
        console.log('[Razorpay DEBUG] localStorage key used for JWT token:', 'pizzaToken');
      } catch (e) {
        console.log('[Razorpay DEBUG] Failed reading localStorage:', e);
      }

      const { data: createData } = await api.post('/payment/create-order', {
        ...form,
        amount,
      });

      console.log('[Razorpay DEBUG] create-order response:', createData);
      
      

      const options = {
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency,
        name: 'PizzaStack',
        description: 'Custom Pizza Order',
        theme: { color: '#FF5A1F' },
        order_id: createData.razorpayOrderId,
        handler: async function (response) {
          try {
            const verifyPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            };

            // DEBUG: auth + headers before verify-payment
            try {
              const token = localStorage.getItem('pizzaToken');
              console.log('[Razorpay DEBUG] (before verify) pizzaToken:', token);
              if (!token) console.log('JWT TOKEN NOT FOUND IN LOCAL STORAGE');
              console.log('[Razorpay DEBUG] (before verify) Authorization header:', token ? `Bearer ${token}` : '(missing)');
              console.log('[Razorpay DEBUG] localStorage keys (before verify):', Object.keys(localStorage || {}));
            } catch (e) {
              console.log('[Razorpay DEBUG] Failed reading localStorage (before verify):', e);
            }

            const verifyRes = await api.post('/payment/verify', verifyPayload);
            console.log('[Razorpay DEBUG] verify-payment response:', verifyRes?.data);
            

            setMessage('Payment Successful');
            setError('');

            localStorage.removeItem('pizzaBuilder');

            setTimeout(() => {
              navigate('/my-orders');
            }, 200);

            return verifyRes;
          } catch (e) {
            console.log('[Razorpay DEBUG] verify-payment failed error:', e);
            console.log('[Razorpay DEBUG] full error.response.data:', e?.response?.data);
            setError('Payment Verification Failed');
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setError('Payment Cancelled');
            setLoading(false);
          },
        },
        // keep payment-method selection simple
        prefill: {
          name: '',
          email: '',
          contact: '',
        },
      };

      // eslint-disable-next-line no-undef
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.log('[Razorpay DEBUG] payment/create-order or checkout failed error:', err);
      console.log('[Razorpay DEBUG] full error.response.data:', err?.response?.data);
      setError(err.response?.data?.message || 'Payment Failed');
      setLoading(false);
    }
  };

  const total = calculateTotal();

  return (
    <div>
      <PageHeader
        title="Pizza Builder"
        subtitle="Build your perfect pizza step by step"
      />

      <div className="mx-auto max-w-4xl">
        <div className="panel p-6">
          <Stepper steps={STEPS} currentStep={currentStep} />

          <Alert type="success">{message}</Alert>
          <Alert type="error">{error}</Alert>

          <form className="mt-8">
            {/* Step 1: Choose Base */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
                    <span>🍕</span> Choose Your Base
                  </h2>
                  <p className="mb-4 text-stone-600">Select the crust style for your pizza</p>
                </div>
                <OptionGrid
                  options={BASES}
                  selectedValue={form.pizzaBase}
                  onSelect={(base) => setForm({ ...form, pizzaBase: base })}
                />
                {errors.pizzaBase && (
                  <p className="text-sm text-red-600">{errors.pizzaBase}</p>
                )}
              </div>
            )}

            {/* Step 2: Choose Sauce */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
                    <span>🍅</span> Choose Your Sauce
                  </h2>
                  <p className="mb-4 text-stone-600">Pick your favorite sauce flavor</p>
                </div>
                <OptionGrid
                  options={SAUCES}
                  selectedValue={form.sauce}
                  onSelect={(sauce) => setForm({ ...form, sauce })}
                />
                {errors.sauce && (
                  <p className="text-sm text-red-600">{errors.sauce}</p>
                )}
              </div>
            )}

            {/* Step 3: Choose Cheese */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
                    <span>🧀</span> Choose Your Cheese
                  </h2>
                  <p className="mb-4 text-stone-600">Select your preferred cheese type</p>
                </div>
                <OptionGrid
                  options={CHEESES}
                  selectedValue={form.cheese}
                  onSelect={(cheese) => setForm({ ...form, cheese })}
                />
                {errors.cheese && (
                  <p className="text-sm text-red-600">{errors.cheese}</p>
                )}
              </div>
            )}

            {/* Step 4: Choose Veggies */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
                    <span>🥬</span> Choose Your Veggies
                  </h2>
                  <p className="mb-4 text-stone-600">
                    Select veggies you want (optional)
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {VEGGIES.map((veggie) => (
                    <label
                      key={veggie}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-stone-200 p-3 transition-all hover:border-orange-300"
                    >
                      <input
                        type="checkbox"
                        checked={form.veggies.includes(veggie)}
                        onChange={() => toggleVeggie(veggie)}
                        className="h-4 w-4 cursor-pointer accent-orange-500"
                      />
                      <span className="flex-1 font-medium text-stone-900">
                        {veggie}
                      </span>
                      {PRICES.veggies[veggie] > 0 && (
                        <span className="text-sm text-orange-600">
                          +Rs. {PRICES.veggies[veggie]}
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Review Order */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
                    <span>✓</span> Review Your Order
                  </h2>
                  <p className="mb-6 text-stone-600">
                    Check your pizza details before placing the order
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg bg-orange-50 p-4">
                    <p className="text-sm text-stone-600">Base</p>
                    <p className="text-xl font-bold text-stone-900">
                      {form.pizzaBase}
                    </p>
                    <p className="text-sm text-orange-600">
                      Rs. {PRICES.bases[form.pizzaBase]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-orange-50 p-4">
                    <p className="text-sm text-stone-600">Sauce</p>
                    <p className="text-xl font-bold text-stone-900">
                      {form.sauce}
                    </p>
                    <p className="text-sm text-orange-600">
                      Rs. {PRICES.sauces[form.sauce]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-orange-50 p-4">
                    <p className="text-sm text-stone-600">Cheese</p>
                    <p className="text-xl font-bold text-stone-900">
                      {form.cheese}
                    </p>
                    <p className="text-sm text-orange-600">
                      Rs. {PRICES.cheeses[form.cheese]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-orange-50 p-4">
                    <p className="text-sm text-stone-600">Veggies</p>
                    <p className="text-xl font-bold text-stone-900">
                      {form.veggies.length > 0 ? form.veggies.length : '0'}
                    </p>
                    <p className="text-sm text-orange-600">
                      Rs. {form.veggies.reduce((sum, v) => sum + (PRICES.veggies[v] || 0), 0)}
                    </p>
                  </div>
                </div>

                {form.veggies.length > 0 && (
                  <div className="rounded-lg border-2 border-stone-200 p-4">
                    <p className="mb-2 text-sm font-semibold text-stone-600">
                      Selected Veggies:
                    </p>
                    <p className="text-stone-900">{form.veggies.join(', ')}</p>
                  </div>
                )}

                <div className="rounded-lg border-2 border-orange-500 bg-orange-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-stone-900">
                      Total Price:
                    </span>
                    <span className="text-3xl font-bold text-orange-600">
                      Rs. {total}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="rounded-lg border-2 border-stone-300 bg-white px-6 py-2 font-semibold text-stone-700 transition-all hover:bg-stone-50"
                >
                  ← Previous
                </button>
              )}

              {currentStep < 5 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 rounded-lg bg-orange-500 px-6 py-2 font-semibold text-white transition-all hover:bg-orange-600 sm:flex-none"
                >
                  Next →
                </button>
              )}

              {currentStep === 5 && (
                <LoadingButton
                  loading={loading}
                  className="flex-1 rounded-lg bg-green-500 px-6 py-2 font-semibold text-white transition-all hover:bg-green-600 disabled:opacity-50 sm:flex-none"
                  type="button"
                  onClick={handlePayNow}
                >
                  {loading ? 'Processing Payment...' : '💳 Pay Now'}
                </LoadingButton>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PizzaBuilder;
