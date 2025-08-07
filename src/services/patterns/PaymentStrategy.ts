// Strategy Pattern Implementation
import { PaymentIntent, PaymentStrategy } from '../../types';
import { supabase } from '../../lib/supabase';

export class StripePaymentStrategy implements PaymentStrategy {
  async processPayment(amount: number, currency: string = 'USD'): Promise<PaymentIntent> {
    try {
      // Call Supabase Edge Function for Stripe payment
      const { data, error } = await supabase.functions.invoke('create-payment-intent', {
        body: {
          amount: Math.round(amount * 100), // Convert to cents
          currency: currency.toLowerCase(),
          payment_method_types: ['card'],
        },
      });

      if (error) throw error;

      return {
        id: data.id,
        amount,
        currency,
        status: data.status,
        client_secret: data.client_secret,
      };
    } catch (error) {
      console.error('Stripe payment error:', error);
      throw new Error('Payment processing failed');
    }
  }
}

export class PayPalPaymentStrategy implements PaymentStrategy {
  async processPayment(amount: number, currency: string = 'USD'): Promise<PaymentIntent> {
    try {
      // Call Supabase Edge Function for PayPal payment
      const { data, error } = await supabase.functions.invoke('create-paypal-order', {
        body: {
          amount: amount.toString(),
          currency: currency.toUpperCase(),
        },
      });

      if (error) throw error;

      return {
        id: data.id,
        amount,
        currency,
        status: data.status,
        client_secret: data.approve_link,
      };
    } catch (error) {
      console.error('PayPal payment error:', error);
      throw new Error('PayPal processing failed');
    }
  }
}

// Context class that uses the strategy
export class PaymentProcessor {
  private strategy: PaymentStrategy;

  constructor(strategy: PaymentStrategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy: PaymentStrategy): void {
    this.strategy = strategy;
  }

  async processPayment(amount: number, currency: string = 'USD'): Promise<PaymentIntent> {
    return this.strategy.processPayment(amount, currency);
  }
}