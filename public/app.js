// Streamflow Staking Education Platform - Frontend JavaScript
class StreamflowEducation {
    constructor() {
        this.apiBase = window.location.origin;
        this.currentData = {
            price: null,
            pool: null,
            stats: null,
            activity: null,
            content: null,
            faq: null
        };
        
        this.initializeApp();
    }
    
    async initializeApp() {
        this.setupEventListeners();
        await this.loadAllData();
        this.startDataRefresh();
    }
    
    setupEventListeners() {
        // Calculator input
        document.getElementById('stakeAmount').addEventListener('input', () => {
            const amount = document.getElementById('stakeAmount').value;
            if (amount && amount > 0) {
                this.calculateRewards();
            }
        });
        
        // FAQ toggles
        document.addEventListener('click', (e) => {
            if (e.target.closest('.faq-question')) {
                this.toggleFAQ(e.target.closest('.faq-item'));
            }
        });
        
        // Smooth scrolling for anchor links
        document.addEventListener('click', (e) => {
            if (e.target.matches('a[href^="#"]')) {
                e.preventDefault();
                const target = document.querySelector(e.target.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    }
    
    async loadAllData() {
        this.showLoading(true);
        
        try {
            const [priceData, poolData, statsData, activityData, contentData, faqData] = await Promise.all([
                this.fetchData('/api/stream/price'),
                this.fetchData('/api/staking/pool'),
                this.fetchData('/api/staking/stats'),
                this.fetchData('/api/staking/activity'),
                this.fetchData('/api/education/content'),
                this.fetchData('/api/faq')
            ]);
            
            this.currentData = {
                price: priceData,
                pool: poolData,
                stats: statsData,
                activity: activityData,
                content: contentData,
                faq: faqData
            };
            
            this.updateUI();
            this.showNotification('Data loaded successfully!');
        } catch (error) {
            console.error('Failed to load data:', error);
            this.showNotification('Failed to load some data', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    
    async fetchData(endpoint) {
        try {
            const response = await fetch(`${this.apiBase}${endpoint}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`Error fetching ${endpoint}:`, error);
            throw error;
        }
    }
    
    updateUI() {
        this.updateHeroStats();
        this.updateBenefits();
        this.updateSteps();
        this.updateLiveStats();
        this.updateActivity();
        this.updateFAQ();
    }
    
    updateHeroStats() {
        if (this.currentData.pool) {
            document.getElementById('currentAPY').textContent = `${this.currentData.pool.apy}%`;
            document.getElementById('totalStakers').textContent = this.formatNumber(this.currentData.pool.totalStakers);
            document.getElementById('totalStaked').textContent = this.formatNumber(this.currentData.pool.totalStaked);
        }
    }
    
    updateBenefits() {
        if (!this.currentData.content?.benefits) return;
        
        const benefitsGrid = document.getElementById('benefitsGrid');
        benefitsGrid.innerHTML = '';
        
        this.currentData.content.benefits.forEach(benefit => {
            const benefitCard = document.createElement('div');
            benefitCard.className = 'benefit-card';
            benefitCard.innerHTML = `
                <div class="benefit-icon">${benefit.icon}</div>
                <h4 class="benefit-title">${benefit.title}</h4>
                <p class="benefit-description">${benefit.description}</p>
                <p class="benefit-details">${benefit.details}</p>
            `;
            benefitsGrid.appendChild(benefitCard);
        });
    }
    
    updateSteps() {
        if (!this.currentData.content?.steps) return;
        
        const stepsContainer = document.getElementById('stepsContainer');
        stepsContainer.innerHTML = '';
        
        this.currentData.content.steps.forEach(step => {
            const stepCard = document.createElement('div');
            stepCard.className = 'step-card';
            stepCard.innerHTML = `
                <div class="step-number">${step.step}</div>
                <h4 class="step-title">${step.title}</h4>
                <p class="step-description">${step.description}</p>
                <a href="https://streamflow.foundation/" target="_blank" class="step-action">${step.action}</a>
            `;
            stepsContainer.appendChild(stepCard);
        });
    }
    
    updateLiveStats() {
        if (!this.currentData.stats) return;
        
        document.getElementById('tvl').textContent = `$${this.formatNumber(this.currentData.stats.totalValueLocked)}`;
        document.getElementById('activeStakers').textContent = this.formatNumber(this.currentData.stats.activeStakers);
        document.getElementById('rewardsToday').textContent = `${this.formatNumber(this.currentData.stats.rewardsDistributedToday)} $STREAM`;
        document.getElementById('governancePower').textContent = `${this.currentData.stats.votingPower}%`;
    }
    
    updateActivity() {
        if (!this.currentData.activity?.activities) return;
        
        const activityList = document.getElementById('activityList');
        activityList.innerHTML = '';
        
        this.currentData.activity.activities.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            
            const icon = activity.type === 'stake' ? '📈' : '💰';
            const timeAgo = this.getTimeAgo(new Date(activity.timestamp));
            
            activityItem.innerHTML = `
                <div class="activity-icon">${icon}</div>
                <div class="activity-content">
                    <div class="activity-type">${activity.type} ${this.formatNumber(activity.amount)} $STREAM</div>
                    <div class="activity-details">${activity.user}</div>
                    <div class="activity-time">${timeAgo}</div>
                </div>
            `;
            activityList.appendChild(activityItem);
        });
    }
    
    updateFAQ() {
        if (!this.currentData.faq?.faqs) return;
        
        const faqContainer = document.getElementById('faqContainer');
        faqContainer.innerHTML = '';
        
        this.currentData.faq.faqs.forEach(faq => {
            const faqItem = document.createElement('div');
            faqItem.className = 'faq-item';
            faqItem.innerHTML = `
                <div class="faq-question">
                    <span>${faq.question}</span>
                    <span class="faq-toggle">+</span>
                </div>
                <div class="faq-answer">
                    <p>${faq.answer}</p>
                </div>
            `;
            faqContainer.appendChild(faqItem);
        });
    }
    
    async calculateRewards() {
        const amount = parseFloat(document.getElementById('stakeAmount').value);
        
        if (!amount || amount <= 0) {
            document.getElementById('calculatorResults').style.display = 'none';
            return;
        }
        
        try {
            const response = await fetch(`${this.apiBase}/api/staking/calculate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ amount, duration: 'yearly' })
            });
            
            const calculations = await response.json();
            
            // Update results display
            document.getElementById('hourlyReward').textContent = `${this.formatNumber(calculations.hourly.reward)} $STREAM`;
            document.getElementById('hourlyTotal').textContent = `Total: ${this.formatNumber(calculations.hourly.total)} $STREAM`;
            
            document.getElementById('dailyReward').textContent = `${this.formatNumber(calculations.daily.reward)} $STREAM`;
            document.getElementById('dailyTotal').textContent = `Total: ${this.formatNumber(calculations.daily.total)} $STREAM`;
            
            document.getElementById('monthlyReward').textContent = `${this.formatNumber(calculations.monthly.reward)} $STREAM`;
            document.getElementById('monthlyTotal').textContent = `Total: ${this.formatNumber(calculations.monthly.total)} $STREAM`;
            
            document.getElementById('yearlyReward').textContent = `${this.formatNumber(calculations.yearly.reward)} $STREAM`;
            document.getElementById('yearlyTotal').textContent = `Total: ${this.formatNumber(calculations.yearly.total)} $STREAM`;
            
            document.getElementById('calculatorResults').style.display = 'block';
            
        } catch (error) {
            console.error('Failed to calculate rewards:', error);
            this.showNotification('Failed to calculate rewards', 'error');
        }
    }
    
    toggleFAQ(faqItem) {
        const answer = faqItem.querySelector('.faq-answer');
        const toggle = faqItem.querySelector('.faq-toggle');
        
        const isActive = answer.classList.contains('active');
        
        // Close all other FAQ items
        document.querySelectorAll('.faq-answer').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelectorAll('.faq-toggle').forEach(item => {
            item.classList.remove('active');
            item.textContent = '+';
        });
        
        // Toggle current item
        if (!isActive) {
            answer.classList.add('active');
            toggle.classList.add('active');
            toggle.textContent = '−';
        }
    }
    
    startDataRefresh() {
        // Refresh data every 30 seconds
        setInterval(() => {
            this.loadAllData();
        }, 30000);
        
        // Update time displays every minute
        setInterval(() => {
            this.updateActivity();
        }, 60000);
    }
    
    // Utility functions
    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toLocaleString();
    }
    
    getTimeAgo(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes}m ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours}h ago`;
        } else {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days}d ago`;
        }
    }
    
    showLoading(show) {
        document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
    }
    
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        
        notificationText.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'block';
        
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }
}

// Global functions for HTML onclick handlers
function setStakeAmount(amount) {
    document.getElementById('stakeAmount').value = amount;
    app.calculateRewards();
}

function calculateRewards() {
    app.calculateRewards();
}

function scrollToCalculator() {
    document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
}

// Initialize the app when the page loads
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new StreamflowEducation();
});

// Add some interactive animations
document.addEventListener('DOMContentLoaded', () => {
    // Animate stat numbers on scroll
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe all stat cards and benefit cards
    document.querySelectorAll('.stat-card, .benefit-card, .step-card').forEach(card => {
        observer.observe(card);
    });
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .stat-card, .benefit-card, .step-card {
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.6s ease;
    }
    
    .stat-card.animate-in, .benefit-card.animate-in, .step-card.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .stat-card:nth-child(1) { transition-delay: 0.1s; }
    .stat-card:nth-child(2) { transition-delay: 0.2s; }
    .stat-card:nth-child(3) { transition-delay: 0.3s; }
    .stat-card:nth-child(4) { transition-delay: 0.4s; }
    
    .benefit-card:nth-child(1) { transition-delay: 0.1s; }
    .benefit-card:nth-child(2) { transition-delay: 0.2s; }
    .benefit-card:nth-child(3) { transition-delay: 0.3s; }
    .benefit-card:nth-child(4) { transition-delay: 0.4s; }
    
    .step-card:nth-child(1) { transition-delay: 0.1s; }
    .step-card:nth-child(2) { transition-delay: 0.2s; }
    .step-card:nth-child(3) { transition-delay: 0.3s; }
    .step-card:nth-child(4) { transition-delay: 0.4s; }
`;
document.head.appendChild(style);
