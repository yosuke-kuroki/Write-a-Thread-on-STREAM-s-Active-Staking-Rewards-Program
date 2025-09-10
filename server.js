const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const { Connection, PublicKey } = require('@solana/web3.js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Solana connection
const connection = new Connection(process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com');

// Streamflow API endpoints
const STREAMFLOW_API = 'https://api.streamflow.finance';
const STREAMFLOW_STAKING_API = 'https://staking.streamflow.finance';

// STREAM token mint address
const STREAM_MINT = '5oVNBeEEQvYi1cX3ir8Dx5n1P7pdxydbGF2X4TxVusJm';

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get STREAM token price and market data
app.get('/api/stream/price', async (req, res) => {
    try {
        // In a real implementation, you would fetch from a price API
        // For demo purposes, we'll simulate price data
        const priceData = {
            price: 0.045, // Example price in USD
            change24h: 12.5,
            marketCap: 45000000,
            volume24h: 2500000,
            lastUpdated: new Date().toISOString()
        };
        
        res.json(priceData);
    } catch (error) {
        console.error('Error fetching STREAM price:', error);
        res.status(500).json({ error: 'Failed to fetch price data' });
    }
});

// Get staking pool information
app.get('/api/staking/pool', async (req, res) => {
    try {
        const poolData = {
            totalStaked: 12500000, // Total STREAM staked
            totalStakers: 2847, // Number of stakers
            apy: 18.5, // Annual percentage yield
            hourlyRewards: 1250, // Hourly rewards distributed
            totalRewardsDistributed: 125000, // Total rewards distributed
            lastRewardTime: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
            nextRewardTime: new Date(Date.now() + 1800000).toISOString() // 30 minutes from now
        };
        
        res.json(poolData);
    } catch (error) {
        console.error('Error fetching staking pool data:', error);
        res.status(500).json({ error: 'Failed to fetch pool data' });
    }
});

// Calculate staking rewards
app.post('/api/staking/calculate', (req, res) => {
    try {
        const { amount, duration } = req.body;
        
        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Invalid amount' });
        }
        
        // Simulate reward calculation
        const hourlyRate = 0.0015; // 0.15% per hour
        const dailyRate = hourlyRate * 24;
        const monthlyRate = dailyRate * 30;
        const yearlyRate = dailyRate * 365;
        
        const calculations = {
            hourly: {
                reward: amount * hourlyRate,
                total: amount + (amount * hourlyRate)
            },
            daily: {
                reward: amount * dailyRate,
                total: amount + (amount * dailyRate)
            },
            monthly: {
                reward: amount * monthlyRate,
                total: amount + (amount * monthlyRate)
            },
            yearly: {
                reward: amount * yearlyRate,
                total: amount + (amount * yearlyRate)
            }
        };
        
        res.json(calculations);
    } catch (error) {
        console.error('Error calculating rewards:', error);
        res.status(500).json({ error: 'Failed to calculate rewards' });
    }
});

// Get staking statistics
app.get('/api/staking/stats', async (req, res) => {
    try {
        const stats = {
            totalValueLocked: 562500, // TVL in USD
            averageStakeAmount: 4395, // Average stake per user
            rewardsDistributedToday: 30000, // STREAM rewards today
            activeStakers: 2847,
            newStakersToday: 45,
            governanceProposals: 12,
            votingPower: 78.5 // Percentage of tokens participating in governance
        };
        
        res.json(stats);
    } catch (error) {
        console.error('Error fetching staking stats:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// Get recent staking activity
app.get('/api/staking/activity', async (req, res) => {
    try {
        const activities = [
            {
                type: 'stake',
                amount: 5000,
                user: '0x1234...5678',
                timestamp: new Date(Date.now() - 300000).toISOString(),
                txHash: 'abc123...def456'
            },
            {
                type: 'claim',
                amount: 125,
                user: '0x9876...5432',
                timestamp: new Date(Date.now() - 600000).toISOString(),
                txHash: 'xyz789...uvw012'
            },
            {
                type: 'stake',
                amount: 2500,
                user: '0x4567...8901',
                timestamp: new Date(Date.now() - 900000).toISOString(),
                txHash: 'mno345...pqr678'
            },
            {
                type: 'claim',
                amount: 89,
                user: '0x2345...6789',
                timestamp: new Date(Date.now() - 1200000).toISOString(),
                txHash: 'stu901...vwx234'
            }
        ];
        
        res.json({ activities });
    } catch (error) {
        console.error('Error fetching staking activity:', error);
        res.status(500).json({ error: 'Failed to fetch activity' });
    }
});

// Get educational content
app.get('/api/education/content', (req, res) => {
    try {
        const content = {
            benefits: [
                {
                    title: "Real Yield from Protocol Revenue",
                    description: "Earn rewards from actual Streamflow protocol revenue, not token inflation",
                    icon: "💰",
                    details: "Streamflow buys back $STREAM tokens every hour using protocol revenue and distributes them to stakers"
                },
                {
                    title: "Hourly Rewards Distribution",
                    description: "Claim rewards every hour on the staking dashboard",
                    icon: "⏰",
                    details: "Unlike other staking programs, you can claim your rewards every single hour"
                },
                {
                    title: "Governance Participation",
                    description: "Vote on the future of the Streamflow protocol",
                    icon: "🗳️",
                    details: "Stakers participate in governance and vote on protocol upgrades and ecosystem decisions"
                },
                {
                    title: "Exponential Growth",
                    description: "More stakers = higher rewards for everyone",
                    icon: "📈",
                    details: "As more tokens are staked, the reward pool grows exponentially, benefiting all participants"
                }
            ],
            steps: [
                {
                    step: 1,
                    title: "Connect Your Wallet",
                    description: "Connect your Solana wallet to the Streamflow staking dashboard",
                    action: "Visit streamflow.foundation"
                },
                {
                    step: 2,
                    title: "Choose Stake Amount",
                    description: "Select how much $STREAM you want to stake (no minimum required)",
                    action: "Enter your desired amount"
                },
                {
                    step: 3,
                    title: "Confirm Transaction",
                    description: "Approve the staking transaction in your wallet",
                    action: "Sign the transaction"
                },
                {
                    step: 4,
                    title: "Start Earning",
                    description: "Begin earning hourly rewards immediately",
                    action: "Claim rewards anytime"
                }
            ]
        };
        
        res.json(content);
    } catch (error) {
        console.error('Error fetching educational content:', error);
        res.status(500).json({ error: 'Failed to fetch content' });
    }
});

// Get FAQ data
app.get('/api/faq', (req, res) => {
    try {
        const faqs = [
            {
                question: "What is Active Staking Rewards (ASR)?",
                answer: "ASR is Streamflow's innovative staking program where users earn real yield from protocol revenue through hourly token buybacks and distributions."
            },
            {
                question: "How often can I claim rewards?",
                answer: "You can claim your staking rewards every single hour on the Streamflow staking dashboard."
            },
            {
                question: "Is there a minimum stake amount?",
                answer: "No, there's no minimum stake amount. You can stake any amount of $STREAM tokens."
            },
            {
                question: "How are rewards calculated?",
                answer: "Rewards are distributed based on your stake size relative to the total staked amount. The more tokens staked, the higher the rewards for everyone."
            },
            {
                question: "Can I unstake anytime?",
                answer: "Yes, you can unstake your tokens at any time, though there may be a cooldown period depending on the staking terms."
            },
            {
                question: "What is governance participation?",
                answer: "As a $STREAM staker, you can vote on protocol upgrades, new features, and ecosystem decisions that shape Streamflow's future."
            }
        ];
        
        res.json({ faqs });
    } catch (error) {
        console.error('Error fetching FAQ:', error);
        res.status(500).json({ error: 'Failed to fetch FAQ' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        service: 'Streamflow Staking Education Platform'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Streamflow Staking Education Platform running on port ${PORT}`);
    console.log(`📚 Learn about $STREAM Active Staking Rewards!`);
    console.log(`🌐 Visit: http://localhost:${PORT}`);
});
