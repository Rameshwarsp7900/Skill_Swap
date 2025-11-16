'use client';

import { useState } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  CreditCard,
  Gift,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
  Target
} from 'lucide-react';

type TransactionType = 'all' | 'earned' | 'spent' | 'purchased' | 'bonus';

export default function CreditsPage() {
  const user = useAuthStore((state) => state.user);
  const [activeFilter, setActiveFilter] = useState<TransactionType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = {
    currentBalance: user?.creditsBalance || 15,
    lifetimeEarned: user?.lifetimeEarned || 25,
    lifetimeSpent: user?.lifetimeSpent || 10,
    thisMonthEarned: 8,
    thisMonthSpent: 3,
    averagePerSession: 2,
  };

  const transactions = [
    {
      id: '1',
      type: 'earned',
      amount: 2,
      description: 'Taught Graphic Design to Mike Chen',
      date: '2024-11-15',
      time: '14:30',
      balanceAfter: 15,
      sessionId: 'sess_123',
    },
    {
      id: '2',
      type: 'spent',
      amount: -1,
      description: 'Learned Spanish from Alex Rodriguez',
      date: '2024-11-14',
      time: '16:00',
      balanceAfter: 13,
      sessionId: 'sess_122',
    },
    {
      id: '3',
      type: 'bonus',
      amount: 2,
      description: 'Bonus: Completed 10 sessions milestone',
      date: '2024-11-13',
      time: '10:00',
      balanceAfter: 14,
    },
    {
      id: '4',
      type: 'earned',
      amount: 2,
      description: 'Taught Photography to Jane Smith',
      date: '2024-11-12',
      time: '11:00',
      balanceAfter: 12,
      sessionId: 'sess_121',
    },
    {
      id: '5',
      type: 'purchased',
      amount: 5,
      description: 'Purchased 5 credits',
      date: '2024-11-10',
      time: '09:15',
      balanceAfter: 10,
      paymentId: 'pay_abc123',
    },
    {
      id: '6',
      type: 'spent',
      amount: -2,
      description: 'Learned Cooking from Maria Garcia',
      date: '2024-11-08',
      time: '18:00',
      balanceAfter: 5,
      sessionId: 'sess_120',
    },
    {
      id: '7',
      type: 'bonus',
      amount: 1,
      description: 'Bonus: Received 5-star review',
      date: '2024-11-07',
      time: '20:30',
      balanceAfter: 7,
    },
  ];

  const filteredTransactions = transactions.filter(t => {
    if (activeFilter !== 'all' && t.type !== activeFilter) return false;
    if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const creditPackages = [
    {
      credits: 5,
      price: 5,
      bonus: 0,
      popular: false,
      savings: 0,
    },
    {
      credits: 11,
      price: 10,
      bonus: 10,
      popular: true,
      savings: 1,
    },
    {
      credits: 24,
      price: 20,
      bonus: 20,
      popular: false,
      savings: 4,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <div className="bg-gradient-to-br from-accent via-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-heading font-bold mb-4">Credits</h1>
          <p className="text-lg opacity-90">Manage your SkillSwap credits</p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6">
        {/* Balance Card */}
        <Card className="mb-6 bg-gradient-to-br from-accent to-accent/80 text-white shadow-xl">
          <CardContent className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm opacity-90 mb-2">Current Balance</div>
                <div className="text-6xl font-bold mb-4 flex items-center gap-3">
                  <Coins className="w-12 h-12" />
                  {stats.currentBalance}
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    <span>Earned: {stats.lifetimeEarned}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingDown className="w-4 h-4" />
                    <span>Spent: {stats.lifetimeSpent}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <Button className="bg-white text-accent hover:bg-white/90 mb-2">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Buy Credits
                </Button>
                <div className="text-xs opacity-75">
                  Credits expire in 12 months
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                  <ArrowUpRight className="w-6 h-6 text-success" />
                </div>
                <Badge variant="success">This Month</Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.thisMonthEarned}</div>
              <div className="text-sm text-text-secondary">Credits Earned</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-error/10 rounded-lg flex items-center justify-center">
                  <ArrowDownRight className="w-6 h-6 text-error" />
                </div>
                <Badge variant="error">This Month</Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.thisMonthSpent}</div>
              <div className="text-sm text-text-secondary">Credits Spent</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <Badge variant="primary">Average</Badge>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.averagePerSession}</div>
              <div className="text-sm text-text-secondary">Per Session</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Transactions */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Transaction History</CardTitle>
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <button
                    onClick={() => setActiveFilter('all')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      activeFilter === 'all'
                        ? 'bg-primary text-white'
                        : 'bg-background text-text-secondary hover:text-text'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveFilter('earned')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      activeFilter === 'earned'
                        ? 'bg-success text-white'
                        : 'bg-background text-text-secondary hover:text-text'
                    }`}
                  >
                    Earned
                  </button>
                  <button
                    onClick={() => setActiveFilter('spent')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      activeFilter === 'spent'
                        ? 'bg-error text-white'
                        : 'bg-background text-text-secondary hover:text-text'
                    }`}
                  >
                    Spent
                  </button>
                  <button
                    onClick={() => setActiveFilter('purchased')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      activeFilter === 'purchased'
                        ? 'bg-accent text-white'
                        : 'bg-background text-text-secondary hover:text-text'
                    }`}
                  >
                    Purchased
                  </button>
                  <button
                    onClick={() => setActiveFilter('bonus')}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      activeFilter === 'bonus'
                        ? 'bg-warning text-white'
                        : 'bg-background text-text-secondary hover:text-text'
                    }`}
                  >
                    Bonus
                  </button>
                </div>

                {/* Search */}
                <div className="relative mb-6">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input
                    type="text"
                    placeholder="Search transactions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Transaction List */}
                <div className="space-y-3">
                  {filteredTransactions.map((transaction) => (
                    <TransactionItem key={transaction.id} transaction={transaction} />
                  ))}
                </div>

                {filteredTransactions.length === 0 && (
                  <div className="text-center py-12">
                    <Coins className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
                    <p className="text-text-secondary">No transactions found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Buy Credits */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-accent" />
                  Buy Credits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {creditPackages.map((pkg, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border-2 transition cursor-pointer ${
                        pkg.popular
                          ? 'border-accent bg-accent/5'
                          : 'border-border hover:border-accent/50'
                      }`}
                    >
                      {pkg.popular && (
                        <Badge variant="primary" className="mb-2">
                          Most Popular
                        </Badge>
                      )}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Coins className="w-5 h-5 text-accent" />
                          <span className="text-2xl font-bold">{pkg.credits}</span>
                          <span className="text-sm text-text-secondary">credits</span>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">${pkg.price}</div>
                          {pkg.bonus > 0 && (
                            <div className="text-xs text-success">+{pkg.bonus}% bonus</div>
                          )}
                        </div>
                      </div>
                      {pkg.savings > 0 && (
                        <div className="text-xs text-success mb-2">
                          Save ${pkg.savings}
                        </div>
                      )}
                      <Button className="w-full" size="sm">
                        Buy Now
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-background rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-text-secondary">
                      <p className="font-medium text-text mb-1">Secure Payment</p>
                      <p>Powered by Stripe. Your payment information is encrypted and secure.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Earn More Credits */}
            <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-warning" />
                  Earn More Credits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-warning/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-warning" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">Teach Sessions</div>
                      <div className="text-sm text-text-secondary">
                        Earn 1-2 credits per hour teaching
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-warning/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Award className="w-4 h-4 text-warning" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">Get 5-Star Reviews</div>
                      <div className="text-sm text-text-secondary">
                        +1 bonus credit per review
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-warning/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Zap className="w-4 h-4 text-warning" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">Complete Milestones</div>
                      <div className="text-sm text-text-secondary">
                        +2 credits at 10 sessions
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-warning/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Gift className="w-4 h-4 text-warning" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">Refer Friends</div>
                      <div className="text-sm text-text-secondary">
                        +5 credits when they complete first session
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Credit Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Credit Policy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-text-secondary">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                    <span>1 credit = 1 hour of learning/teaching</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                    <span>Credits expire after 12 months</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                    <span>Maximum balance: 50 credits</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                    <span>Non-refundable after purchase</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function TransactionItem({ transaction }: { transaction: any }) {
  const getIcon = () => {
    switch (transaction.type) {
      case 'earned':
        return <ArrowUpRight className="w-5 h-5 text-success" />;
      case 'spent':
        return <ArrowDownRight className="w-5 h-5 text-error" />;
      case 'purchased':
        return <CreditCard className="w-5 h-5 text-accent" />;
      case 'bonus':
        return <Gift className="w-5 h-5 text-warning" />;
      default:
        return <Coins className="w-5 h-5 text-text-secondary" />;
    }
  };

  const getColor = () => {
    switch (transaction.type) {
      case 'earned':
        return 'text-success';
      case 'spent':
        return 'text-error';
      case 'purchased':
        return 'text-accent';
      case 'bonus':
        return 'text-warning';
      default:
        return 'text-text';
    }
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-background rounded-lg hover:bg-background/80 transition">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
        transaction.type === 'earned' ? 'bg-success/10' :
        transaction.type === 'spent' ? 'bg-error/10' :
        transaction.type === 'purchased' ? 'bg-accent/10' :
        'bg-warning/10'
      }`}>
        {getIcon()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-medium mb-1">{transaction.description}</div>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Calendar className="w-3 h-3" />
          <span>{transaction.date}</span>
          <span>•</span>
          <Clock className="w-3 h-3" />
          <span>{transaction.time}</span>
        </div>
      </div>

      <div className="text-right">
        <div className={`text-lg font-bold ${getColor()}`}>
          {transaction.amount > 0 ? '+' : ''}{transaction.amount}
        </div>
        <div className="text-xs text-text-secondary">
          Balance: {transaction.balanceAfter}
        </div>
      </div>
    </div>
  );
}
