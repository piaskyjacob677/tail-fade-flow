import React, { useState } from 'react';
import { X, Check, Zap, Shield, TrendingUp, Link, Calendar, CreditCard } from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose }) => {
  const [hasLinkedAccount, setHasLinkedAccount] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const plans = [
    {
      id: 'monthly-linked',
      name: 'Monthly Pro',
      price: '$9.99',
      period: '/month',
      description: 'Perfect for active traders',
      features: [
        'Real-time market data',
        'Advanced analytics',
        'Portfolio tracking',
        'Email alerts',
        'Mobile app access',
        'Priority support'
      ],
      popular: true,
      available: hasLinkedAccount,
      requirement: 'Requires linked sportsbook account',
      icon: Link,
      color: 'from-sky-400 to-blue-500'
    },
    {
      id: 'monthly-standard',
      name: 'Monthly Standard',
      price: '$19.99',
      period: '/month',
      description: 'Full access without linking',
      features: [
        'Real-time market data',
        'Advanced analytics',
        'Portfolio tracking',
        'Email alerts',
        'Mobile app access',
        'Standard support'
      ],
      popular: false,
      available: !hasLinkedAccount,
      requirement: 'No account linking required',
      icon: CreditCard,
      color: 'from-zinc-400 to-zinc-600'
    },
    {
      id: 'yearly',
      name: 'Yearly Pro',
      price: '$49.99',
      period: '/year',
      description: 'Best value for committed users',
      features: [
        'Everything in Monthly Pro',
        'Advanced reporting',
        'Custom alerts',
        'API access',
        'White-label options',
        'Dedicated support'
      ],
      popular: false,
      available: true,
      requirement: 'Available to all users',
      icon: Calendar,
      color: 'from-emerald-400 to-green-500',
      savings: 'Save 79%'
    }
  ];

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleContinue = () => {
    if (selectedPlan) {
      console.log('Selected plan:', selectedPlan);
      alert(`Proceeding with ${plans.find(p => p.id === selectedPlan)?.name} plan`);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
      <div className="bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div>
            <h2 className="text-3xl font-bold text-white">Choose Your Plan</h2>
            <p className="text-zinc-400 mt-2">Select the perfect plan for your trading needs</p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors p-2 hover:bg-zinc-800 rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {/* Account Linking Toggle */}
          <div className="mb-8 p-4 bg-zinc-800 rounded-xl border border-zinc-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">Sportsbook Account Status</h3>
                <p className="text-zinc-400 text-sm mt-1">
                  Link your account to unlock better pricing
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-sm ${hasLinkedAccount ? 'text-zinc-400' : 'text-white'}`}>
                  Not Linked
                </span>
                <button
                  onClick={() => setHasLinkedAccount(!hasLinkedAccount)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    hasLinkedAccount ? 'bg-sky-400' : 'bg-zinc-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      hasLinkedAccount ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className={`text-sm ${hasLinkedAccount ? 'text-white' : 'text-zinc-400'}`}>
                  Linked
                </span>
              </div>
            </div>
          </div>

          {/* Pricing Plans */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {plans.map((plan) => {
              const IconComponent = plan.icon;
              const isSelected = selectedPlan === plan.id;
              const isAvailable = plan.available;
              
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border-2 transition-all duration-300 ${
                    isSelected
                      ? 'border-sky-400 bg-zinc-800/50'
                      : isAvailable
                      ? 'border-zinc-700 bg-zinc-800/30 hover:border-zinc-600'
                      : 'border-zinc-800 bg-zinc-900/50 opacity-60'
                  } ${isAvailable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                  onClick={() => isAvailable && handlePlanSelect(plan.id)}
                >
                  {plan.popular && isAvailable && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-gradient-to-r from-sky-400 to-blue-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                        RECOMMENDED
                      </span>
                    </div>
                  )}
                  
                  {plan.savings && (
                    <div className="absolute -top-3 right-4">
                      <span className="bg-gradient-to-r from-emerald-400 to-green-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                        {plan.savings}
                      </span>
                    </div>
                  )}

                  <div className="p-6">
                    {/* Plan Header */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2 rounded-lg bg-gradient-to-r ${plan.color}`}>
                        <IconComponent size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                        <p className="text-zinc-400 text-sm">{plan.description}</p>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="mb-4">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-bold text-white">{plan.price}</span>
                        <span className="text-zinc-400">{plan.period}</span>
                      </div>
                      <p className="text-zinc-500 text-sm mt-1">{plan.requirement}</p>
                    </div>

                    {/* Features */}
                    <div className="space-y-3 mb-6">
                      {plan.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <Check size={16} className="text-sky-400 flex-shrink-0" />
                          <span className="text-zinc-300 text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Selection Indicator */}
                    {isAvailable && (
                      <div className="flex items-center justify-center">
                        <div
                          className={`w-6 h-6 rounded-full border-2 transition-all ${
                            isSelected
                              ? 'border-sky-400 bg-sky-400'
                              : 'border-zinc-600'
                          }`}
                        >
                          {isSelected && (
                            <Check size={16} className="text-black m-auto" />
                          )}
                        </div>
                      </div>
                    )}

                    {!isAvailable && (
                      <div className="text-center">
                        <p className="text-zinc-500 text-sm">
                          {hasLinkedAccount ? 'Link account to access' : 'Available with linked account'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-zinc-700 text-zinc-300 rounded-lg hover:bg-zinc-800 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleContinue}
              disabled={!selectedPlan}
              className={`flex-1 font-bold py-3 px-6 rounded-lg transition-colors ${
                selectedPlan
                  ? 'bg-sky-400 hover:bg-sky-500 text-black'
                  : 'bg-zinc-700 text-zinc-500 cursor-not-allowed'
              }`}
            >
              Continue with Selected Plan
            </button>
          </div>

          {/* Security Notice */}
          <div className="mt-6 text-center">
            <p className="text-zinc-500 text-xs">
              Secure payment processing • Cancel anytime • 30-day money-back guarantee
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingModal;