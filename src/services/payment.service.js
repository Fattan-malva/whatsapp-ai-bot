const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy');
const db = require('../database/db.service');

class PaymentService {
    async createCheckoutSession(userId, planId) {
        try {
            const user = (await db.query('SELECT email FROM users WHERE id = @userId', { userId }))[0];
            if (!user) throw new Error('User not found');

            const plans = {
                free: { name: 'Free', price: 0, months: 0 },
                pro: { name: 'Pro', price: 9900, months: 1 },
                enterprise: { name: 'Enterprise', price: 29900, months: 1 }
            };

            const plan = plans[planId];
            if (!plan) throw new Error('Invalid plan');

            if (plan.price === 0) {
                // Update user plan to free
                await db.run('UPDATE users SET subscription_plan = @subscription_plan WHERE id = @userId', { subscription_plan: 'free', userId });
                return { status: 'success', plan: 'free' };
            }

            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                mode: 'subscription',
                customer_email: user.email,
                line_items: [
                    {
                        price_data: {
                            currency: 'usd',
                            product_data: {
                                name: `WaBot AI - ${plan.name} Plan`,
                                description: `Monthly subscription for ${plan.name} plan`
                            },
                            unit_amount: plan.price,
                            recurring: { interval: 'month' }
                        },
                        quantity: 1
                    }
                ],
                success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-cancel`
            });

            return {
                sessionId: session.id,
                url: session.url
            };
        } catch (error) {
            console.error('Checkout session error:', error);
            throw error;
        }
    }

    async handleWebhook(event) {
        try {
            switch (event.type) {
                case 'checkout.session.completed':
                    await this.handleCheckoutComplete(event.data.object);
                    break;
                case 'customer.subscription.updated':
                    await this.handleSubscriptionUpdate(event.data.object);
                    break;
                case 'customer.subscription.deleted':
                    await this.handleSubscriptionCancel(event.data.object);
                    break;
            }
        } catch (error) {
            console.error('Webhook error:', error);
        }
    }

    async handleCheckoutComplete(session) {
        try {
            const user = (await db.query('SELECT id FROM users WHERE email = @email', { email: session.customer_email }))[0];
            if (!user) return;

            // Extract plan from product name
            let planName = 'pro';
            if (session.display_items) {
                const productName = session.display_items[0]?.name || '';
                if (productName.includes('Enterprise')) planName = 'enterprise';
                if (productName.includes('Pro')) planName = 'pro';
            }

            await db.run('UPDATE users SET subscription_plan = @subscription_plan WHERE id = @userId', { subscription_plan: planName, userId: user.id });
            console.log(`✅ User ${user.id} upgraded to ${planName} plan`);
        } catch (error) {
            console.error('Checkout complete error:', error);
        }
    }

    async handleSubscriptionUpdate(subscription) {
        // Handle subscription updates
        console.log('Subscription updated:', subscription.id);
    }

    async handleSubscriptionCancel(subscription) {
        try {
            // Revert user to free plan when subscription is cancelled
            const user = (await db.query('SELECT id FROM users WHERE email = @email', { email: subscription.customer_email }))[0];
            if (user) {
                await db.run('UPDATE users SET plan = @plan WHERE id = @userId', { plan: 'free', userId: user.id });
                console.log(`✅ User ${user.id} downgraded to free plan`);
            }
        } catch (error) {
            console.error('Subscription cancel error:', error);
        }
    }

    async getPortalSession(userId) {
        try {
            const user = (await db.query('SELECT email FROM users WHERE id = @userId', { userId }))[0];
            if (!user) throw new Error('User not found');

            const session = await stripe.billingPortal.sessions.create({
                customer: user.stripe_customer_id,
                return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pages/settings.html`
            });

            return { url: session.url };
        } catch (error) {
            console.error('Portal session error:', error);
            throw error;
        }
    }
}

module.exports = new PaymentService();
