'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/auth-store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Coins,
  Calendar,
  MessageSquare,
  TrendingUp,
  Clock,
  Star,
  Users,
  BookOpen,
  ArrowRight,
  Bell,
  Search,
  Menu,
  Sparkles,
  Award,
  Zap,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    sessionsCompleted: 12,
    hoursLearned: 24,
    hoursTaught: 18,
    averageRating: 4.8,
    responseRate: 95,
  });

  const upcomingSessions = [
    {
      id: '1',
      skill: 'Web Development',
      partner: 'Emma Williams',
      partnerImage: '/avatars/emma.jpg',
      date: '2024-11-20',
      time: '14:00',
      type: 'remote',
      status: 'accepted',
      role: 'learner'
    },
    {
      id: '2',
      skill: 'Graphic Design',
      partner: 'Mike Chen',
      partnerImage: '/avatars/mike.jpg',
      date: '2024-11-22',
      time: '10:00',
      type: 'in-person',
      status: 'accepted',
      role: 'teacher'
    },
  ];

  const sessionRequests = [
    {
      id: '1',
      skill: 'Guitar',
      requester: 'John Doe',
      requesterImage: '/avatars/john.jpg',
      date: '2024-11-25',
      time: '16:00',
      credits: 2,
      message: 'Hi! I\'m a complete beginner and would love to learn from you.',
    },
  ];

  const recentActivity = [
    {
      type: 'session_completed',
      message: 'Completed session with Emma Williams',
      time: '2 hours ago',
      icon: CheckCircle2,
      color: 'text-success'
    },
    {
      type: 'credits_earned',
      message: 'Earned 2 credits from teaching',
      time: '2 hours ago',
      icon: Coins,
      color: 'text-accent'
    },
    {
      type: 'review_received',
      message: 'Received 5-star review from Mike Chen',
      time: '1 day ago',
      icon: Star,
      color: 'text-warning'
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <img src="/logo.png" alt="SkillSwap Logo" className="w-10 h-10 object-contain" />
                <span className="text-2xl font-heading font-bold">SkillSwap</span>
              </Link>
              
              <nav className="hidden md:flex items-center gap-6">
                <Link href="/dashboard" className="text-primary font-medium">
                  Dashboard
                </Link>
                <Link href="/discover" className="text-text-secondary hover:text-text transition">
                  Discover
                </Link>
                <Link href="/sessions" className="text-text-secondary hover:text-text transition">
                  Sessions
                </Link>
                <Link href="/messages" className="text-text-secondary hover:text-text transition">
                  Messages
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <button className="relative p-2 hover:bg-background rounded-lg transition">
                <Bell className="w-6 h-6 text-text-secondary" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full"></span>
              </button>
              
              <Link href="/credits" className="flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition">
                <Coins className="w-5 h-5" />
                <span className="font-bold">{user?.creditsBalance || 0}</span>
              </Link>

              <Link href="/profile">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-bold mb-2">
            Welcome back, {user?.fullName?.split(' ')[0]}! 👋
          </h1>
          <p className="text-text-secondary text-lg">
            Here's what's happening with your skill exchanges
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-lg transition">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Coins className="w-6 h-6 text-accent" />
                </div>
                <span className="text-xs text-text-secondary">Available</span>
              </div>
              <div className="text-3xl font-bold mb-1">{user?.creditsBalance || 0}</div>
              <div className="text-sm text-text-secondary">Credits</div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-success">+5 this week</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <span className="text-xs text-text-secondary">Total</span>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.sessionsCompleted}</div>
              <div className="text-sm text-text-secondary">Sessions</div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span className="text-success">100% completion</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-warning" />
                </div>
                <span className="text-xs text-text-secondary">Average</span>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.averageRating}</div>
              <div className="text-sm text-text-secondary">Rating</div>
              <div className="mt-4 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-warning text-warning" />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-secondary" />
                </div>
                <span className="text-xs text-text-secondary">Response</span>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.responseRate}%</div>
              <div className="text-sm text-text-secondary">Response Rate</div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <Clock className="w-4 h-4 text-secondary" />
                <span className="text-secondary">Avg 2h response</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Session Requests */}
            {sessionRequests.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-warning" />
                      Session Requests
                      <span className="px-2 py-1 bg-warning/10 text-warning text-xs rounded-full">
                        {sessionRequests.length}
                      </span>
                    </CardTitle>
                    <Link href="/sessions/requests" className="text-sm text-primary hover:underline">
                      View all
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sessionRequests.map((request) => (
                      <div key={request.id} className="p-4 bg-background rounded-lg border border-border">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                            {request.requester.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-semibold">{request.requester}</h4>
                                <p className="text-sm text-text-secondary">
                                  wants to learn <span className="text-primary font-medium">{request.skill}</span>
                                </p>
                              </div>
                              <div className="flex items-center gap-1 text-accent">
                                <Coins className="w-4 h-4" />
                                <span className="font-bold">{request.credits}</span>
                              </div>
                            </div>
                            <p className="text-sm text-text-secondary mb-3 italic">
                              "{request.message}"
                            </p>
                            <div className="flex items-center gap-2 text-sm text-text-secondary mb-3">
                              <Calendar className="w-4 h-4" />
                              <span>{request.date} at {request.time}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button size="sm" className="flex-1">
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Accept
                              </Button>
                              <Button size="sm" variant="outline" className="flex-1">
                                <XCircle className="w-4 h-4 mr-2" />
                                Decline
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Upcoming Sessions */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Upcoming Sessions
                  </CardTitle>
                  <Link href="/sessions" className="text-sm text-primary hover:underline">
                    View all
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {upcomingSessions.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingSessions.map((session) => (
                        <div key={session.id} className="p-4 bg-background rounded-lg border border-border hover:border-primary/50 transition cursor-pointer">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                              {session.partner.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-semibold">{session.partner}</h4>
                                  <p className="text-sm text-text-secondary">
                                    {session.role === 'teacher' ? 'Learning' : 'Teaching'}{' '}
                                    <span className="text-primary font-medium">{session.skill}</span>
                                  </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  session.type === 'remote' 
                                    ? 'bg-accent/10 text-accent' 
                                    : 'bg-secondary/10 text-secondary'
                                }`}>
                                  {session.type === 'remote' ? '🌐 Remote' : '📍 In-person'}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-text-secondary mb-3">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>{session.date}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{session.time}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline" className="flex-1">
                                  <MessageSquare className="w-4 h-4 mr-2" />
                                  Message
                                </Button>
                                <Button size="sm" className="flex-1">
                                  View Details
                                  <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Calendar className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
                      <p className="text-text-secondary mb-4">No upcoming sessions</p>
                      <Link href="/discover">
                        <Button>
                          <Search className="w-4 h-4 mr-2" />
                          Find Skills to Learn
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <Link href="/discover">
                    <button className="w-full p-4 bg-primary/5 hover:bg-primary/10 rounded-lg border-2 border-primary/20 hover:border-primary/50 transition text-left">
                      <Search className="w-6 h-6 text-primary mb-2" />
                      <div className="font-semibold">Find Skills</div>
                      <div className="text-xs text-text-secondary">Browse teachers</div>
                    </button>
                  </Link>
                  
                  <Link href="/profile/skills">
                    <button className="w-full p-4 bg-secondary/5 hover:bg-secondary/10 rounded-lg border-2 border-secondary/20 hover:border-secondary/50 transition text-left">
                      <BookOpen className="w-6 h-6 text-secondary mb-2" />
                      <div className="font-semibold">Add Skills</div>
                      <div className="text-xs text-text-secondary">Update profile</div>
                    </button>
                  </Link>
                  
                  <Link href="/credits">
                    <button className="w-full p-4 bg-accent/5 hover:bg-accent/10 rounded-lg border-2 border-accent/20 hover:border-accent/50 transition text-left">
                      <Coins className="w-6 h-6 text-accent mb-2" />
                      <div className="font-semibold">Buy Credits</div>
                      <div className="text-xs text-text-secondary">Get more credits</div>
                    </button>
                  </Link>
                  
                  <Link href="/messages">
                    <button className="w-full p-4 bg-warning/5 hover:bg-warning/10 rounded-lg border-2 border-warning/20 hover:border-warning/50 transition text-left">
                      <MessageSquare className="w-6 h-6 text-warning mb-2" />
                      <div className="font-semibold">Messages</div>
                      <div className="text-xs text-text-secondary">Chat with users</div>
                    </button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-warning" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => {
                    const Icon = activity.icon;
                    return (
                      <div key={index} className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full bg-background flex items-center justify-center flex-shrink-0 ${activity.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.message}</p>
                          <p className="text-xs text-text-secondary">{activity.time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-warning" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { name: 'First Session', icon: '🎯', unlocked: true },
                    { name: '10 Sessions', icon: '⭐', unlocked: true },
                    { name: '5-Star Teacher', icon: '🌟', unlocked: false },
                    { name: 'Verified Expert', icon: '✅', unlocked: false },
                    { name: '30-Day Streak', icon: '🔥', unlocked: false },
                    { name: 'Community Helper', icon: '💝', unlocked: false },
                  ].map((badge, index) => (
                    <div
                      key={index}
                      className={`aspect-square rounded-lg flex flex-col items-center justify-center p-2 ${
                        badge.unlocked
                          ? 'bg-gradient-to-br from-warning/20 to-warning/10 border-2 border-warning/30'
                          : 'bg-background border-2 border-border opacity-50'
                      }`}
                    >
                      <div className="text-2xl mb-1">{badge.icon}</div>
                      <div className="text-xs text-center font-medium">{badge.name}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Progress Card */}
            <Card className="bg-gradient-to-br from-primary via-secondary to-accent text-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">Level 3</div>
                    <div className="text-sm opacity-90">Skill Swapper</div>
                  </div>
                </div>
                <div className="mb-2">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>Progress to Level 4</span>
                    <span>75%</span>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <p className="text-xs opacity-90">Complete 3 more sessions to level up!</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
