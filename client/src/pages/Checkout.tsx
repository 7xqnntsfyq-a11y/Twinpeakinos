import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Lock, CreditCard } from 'lucide-react';
import { useLocation } from 'wouter';

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  console.error('Missing VITE_STRIPE_PUBLIC_KEY environment variable');
}
const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

const PREMIUM_PRICE = 9.99;

const CheckoutForm = ({ onSuccess }: { onSuccess: (paymentIntentId: string) => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else if (paymentIntent) {
        if (paymentIntent.status === 'succeeded') {
          onSuccess(paymentIntent.id);
        } else if (paymentIntent.status === 'processing') {
          toast({
            title: "Payment Processing",
            description: "Your payment is being processed. This may take a few moments.",
          });
        } else {
          toast({
            title: "Payment Status Unknown",
            description: `Payment status: ${paymentIntent.status}. Please contact support if this persists.`,
            variant: "destructive",
          });
        }
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        className="w-full bg-blue-500 hover:bg-blue-600"
        disabled={!stripe || isProcessing}
        data-testid="button-submit-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4 mr-2" />
            Pay ${PREMIUM_PRICE.toFixed(2)}
          </>
        )}
      </Button>
      <p className="text-xs text-center text-muted-foreground">
        Secured by Stripe. Your payment information is encrypted and never stored on our servers.
      </p>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [email, setEmail] = useState("");
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleCreatePaymentIntent = async () => {
    if (!email || !email.includes('@')) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    const sessionId = localStorage.getItem('chatSessionId');
    if (!sessionId) {
      toast({
        title: "No Session Found",
        description: "Please start a chat session first",
        variant: "destructive",
      });
      setLocation('/chat');
      return;
    }

    setIsCreatingIntent(true);

    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", { 
        sessionId, 
        email, 
        amount: PREMIUM_PRICE 
      });
      const data = await response.json();
      
      if (data.clientSecret) {
        setClientSecret(data.clientSecret);
      } else {
        throw new Error(data.message || 'Failed to create payment intent');
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to initialize payment",
        variant: "destructive",
      });
    } finally {
      setIsCreatingIntent(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    const sessionId = localStorage.getItem('chatSessionId');
    if (!sessionId) {
      toast({
        title: "Error",
        description: "Session not found",
        variant: "destructive",
      });
      return;
    }

    setIsConfirming(true);

    try {
      const response = await apiRequest("POST", "/api/confirm-payment", {
        paymentIntentId,
        sessionId,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Payment confirmation failed');
      }

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Payment Successful!",
          description: "You now have unlimited AI messages!",
        });
        localStorage.setItem('isPremium', 'true');
        setTimeout(() => {
          setLocation('/chat');
        }, 1000);
      } else {
        throw new Error(data.message || 'Payment confirmation failed');
      }
    } catch (error: any) {
      setIsConfirming(false);
      toast({
        title: "Payment Confirmation Failed",
        description: error.message || "Failed to confirm payment. Please try again or contact support.",
        variant: "destructive",
      });
    }
  };

  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <Card className="max-w-md w-full bg-black border-blue-400/30">
          <CardHeader>
            <CardTitle className="text-red-400">Payment Not Available</CardTitle>
            <CardDescription>
              Stripe is not configured. Please contact support.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <Card className="max-w-md w-full bg-black border-blue-400/30" data-testid="card-email-form">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-blue-400" />
              <CardTitle className="text-blue-400">Upgrade to Premium</CardTitle>
            </div>
            <CardDescription>
              Get unlimited AI messages for a one-time payment of ${PREMIUM_PRICE.toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-blue-300">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-black border-blue-400/30 text-blue-400"
                data-testid="input-email"
              />
              <p className="text-xs text-muted-foreground">
                We'll send your receipt to this email
              </p>
            </div>
            <Button 
              onClick={handleCreatePaymentIntent}
              disabled={isCreatingIntent}
              className="w-full bg-blue-500 hover:bg-blue-600"
              data-testid="button-continue-payment"
            >
              {isCreatingIntent ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                'Continue to Payment'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <Card className="max-w-md w-full bg-black border-blue-400/30" data-testid="card-payment-form">
        <CardHeader>
          <CardTitle className="text-blue-400">Complete Your Purchase</CardTitle>
          <CardDescription>
            Enter your payment details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isConfirming ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
              <p className="text-blue-300">Confirming your payment...</p>
            </div>
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm onSuccess={handlePaymentSuccess} />
            </Elements>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
