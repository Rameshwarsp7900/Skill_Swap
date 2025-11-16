'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Star,
  Upload,
  Eye,
  Filter,
  Search,
  ArrowRight,
  Users,
  TrendingUp,
  Award
} from 'lucide-react';

type TabType = 'upcoming' | 'requests' | 'past';

export default function SessionsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  const upcomingSessions = [
    {
      id: '1',
      skill: 'Web Development',
      partner: 'Emma Williams',
      partnerImage: null,
      date: '2024-11-20',
      time: '14:00',
      duration: 2,
      type: 'remote',
      status: 'accepted',
      role: 'learner',
      credits: 4,
      meetingLink: 'https://zoom.us/j/123456789',
      notes: 'Looking forward to learning React hooks!',
      canCheckIn: false,
    },
    {
      id: '2',
      skill: 'Graphic Design',
      partner: 'Mike Chen',
      partnerImage: null,
      date: '2024-11-22',
      time: '10:00',
      duration: 1,
      type: 'in-person',
      status: 'accepted',
      role: 'teacher',
      credits: 2,
      location: 'Central Park, New York',
      notes: 'Will teach basics of Adobe Illustrator',
      canCheckIn: false,
    },
  ];

  const sessionRequests = [
    {
      id: '1',
      skill: 'Guitar',
      requester: 'John Doe',
      requesterImage: null,
      date: '2024-11-25',
      time: '16:00',
      duration: 2,
      type: 'remote',
      credits: 4,
      message: 'Hi! I\'m a complete beginner and would love to learn from you. I have a guitar and basic equipment ready.',
      requestedAt: '2 hours ago',
    },
    {
      id: '2',
      skill: 'Photography',
      requester: 'Jane Smith',
      requesterImage: null,
      date: '2024-11-26',
      time: '14:00',
      duration: 1,
      type: 'in-person',
      credits: 2,
      location: 'Brooklyn Bridge Park',
      message: 'Would love to learn outdoor photography techniques!',
      requestedAt: '1 day ago',
    },
  ];

  const pastSessions = [
    {
      id: '1',
      skill: 'Spanish',
      partner: 'Alex Rodriguez',
      partnerImage: null,
      date: '2024-11-10',
      time: '15:00',
      duration: 1,
      type: 'remote',
      role: 'learner',
      credits: 1,
      status: 'completed',
      rating: 5,
      review: 'Excellent teacher! Very patient and knowledgeable.',
      hasReview: true,
    },
    {
      id: '2',
      skill: 'Cooking',
      partner: 'Maria Garcia',
      partnerImage: null,
      date: '2024-11-08',
      time: '18:00',
      duration: 2,
      type: 'in-person',
      role: 'learner',
      credits: 2,
      status: 'completed',
      rating: 4,
      review: 'Great session! Learned to make authentic paella.',
      hasReview: true,
    },
    {
      id: '3',
      skill: 'Yoga',
      partner: 'Lisa Anderson',
      partnerImage: null,
      date: '2024-11-05',
      time: '07:00',
      duration: 1,
      type: 'remote',
      role: 'learner',
      credits: 1,
      status: 'completed',
      rating: null,
      hasReview: false,
    },
  ];

  const stats = {
    totalSessions: 12,
    upcomingSessions: upcomingSessions.length,
    pendingRequests: sessionRequests.length,
    completionRate: 100,
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-secondary to-accent text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-heading font-bold mb-4">My Sessions</h1>
          <p className="text-lg opacity-90">Manage your learning and teaching sessions</p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.totalSessions}</div>
                  <div className="text-xs text-text-secondary">Total</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.upcomingSessions}</div>
                  <div className="text-xs text-text-secondary">Upcoming</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.pendingRequests}</div>
                  <div className="text-xs text-text-secondary">Requests</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.completionRate}%</div>
                  <div className="text-xs text-text-secondary">Complete</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Card className="mb-6">
          <CardContent className="p-0">
            <div className="flex border-b border-border">
              <button
                onClick={() => setActiveTab('upcoming')}
                className={`flex-1 px-6 py-4 font-medium transition ${
                  activeTab === 'upcoming'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-text-secondary hover:text-text'
                }`}
              >
                Upcoming ({upcomingSessions.length})
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`flex-1 px-6 py-4 font-medium transition relative ${
                  activeTab === 'requests'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-text-secondary hover:text-text'
                }`}
              >
                Requests ({sessionRequests.length})
                {sessionRequests.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-warning rounded-full"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('past')}
                className={`flex-1 px-6 py-4 font-medium transition ${
                  activeTab === 'past'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-text-secondary hover:text-text'
                }`}
              >
                Past ({pastSessions.length})
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        {activeTab === 'upcoming' && (
          <div className="space-y-4">
            {upcomingSessions.map((session) => (
              <UpcomingSessionCard key={session.id} session={session} />
            ))}
            {upcomingSessions.length === 0 && (
              <EmptyState
                icon={Calendar}
                title="No upcoming sessions"
                description="You don't have any scheduled sessions yet"
                action={
                  <Link href="/discover">
                    <Button>
                      <Search className="w-4 h-4 mr-2" />
                      Find Skills to Learn
                    </Button>
                  </Link>
                }
              />
            )}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="space-y-4">
            {sessionRequests.map((request) => (
              <SessionRequestCard key={request.id} request={request} />
            ))}
            {sessionRequests.length === 0 && (
              <EmptyState
                icon={AlertCircle}
                title="No pending requests"
                description="You don't have any session requests at the moment"
              />
            )}
          </div>
        )}

        {activeTab === 'past' && (
          <div className="space-y-4">
            {pastSessions.map((session) => (
              <PastSessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function UpcomingSessionCard({ session }: { session: any }) {
  const sessionDate = new Date(session.date + 'T' + session.time);
  const now = new Date();
  const hoursUntil = (sessionDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  const canCheckIn = hoursUntil <= 0.17; // 10 minutes before

  return (
    <Card className="hover:shadow-lg transition">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar fallback={session.partner.charAt(0)} size="lg" />
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-lg">{session.partner}</h3>
                <p className="text-text-secondary">
                  {session.role === 'teacher' ? 'Learning' : 'Teaching'}{' '}
                  <span className="text-primary font-medium">{session.skill}</span>
                </p>
              </div>
              <Badge variant={session.type === 'remote' ? 'primary' : 'secondary'}>
                {session.type === 'remote' ? (
                  <><Video className="w-3 h-3 mr-1" /> Remote</>
                ) : (
                  <><MapPin className="w-3 h-3 mr-1" /> In-person</>
                )}
              </Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-text-secondary" />
                <span>{session.date}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-text-secondary" />
                <span>{session.time} ({session.duration}h)</span>
              </div>
              {session.type === 'remote' && session.meetingLink && (
                <div className="flex items-center gap-2 text-sm">
                  <Video className="w-4 h-4 text-text-secondary" />
                  <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Join Meeting
                  </a>
                </div>
              )}
              {session.type === 'in-person' && session.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-text-secondary" />
                  <span>{session.location}</span>
                </div>
              )}
            </div>

            {session.notes && (
              <div className="p-3 bg-background rounded-lg mb-4">
                <p className="text-sm text-text-secondary italic">"{session.notes}"</p>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-secondary">Credits:</span>
                <span className="font-bold text-accent">{session.credits}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Message
                </Button>
                {canCheckIn ? (
                  <Button size="sm" className="bg-success hover:bg-success/90">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Check In
                  </Button>
                ) : (
                  <Button size="sm">
                    View Details
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SessionRequestCard({ request }: { request: any }) {
  return (
    <Card className="border-l-4 border-l-warning">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar fallback={request.requester.charAt(0)} size="lg" />
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-lg">{request.requester}</h3>
                <p className="text-text-secondary">
                  wants to learn <span className="text-primary font-medium">{request.skill}</span>
                </p>
                <p className="text-xs text-text-secondary mt-1">Requested {request.requestedAt}</p>
              </div>
              <div className="flex items-center gap-1 text-accent">
                <span className="text-sm">Credits:</span>
                <span className="font-bold text-lg">{request.credits}</span>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-text-secondary" />
                <span>{request.date}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-text-secondary" />
                <span>{request.time} ({request.duration}h)</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {request.type === 'remote' ? (
                  <><Video className="w-4 h-4 text-text-secondary" /> Remote</>
                ) : (
                  <><MapPin className="w-4 h-4 text-text-secondary" /> {request.location}</>
                )}
              </div>
            </div>

            <div className="p-4 bg-background rounded-lg mb-4">
              <p className="text-sm text-text-secondary italic">"{request.message}"</p>
            </div>

            <div className="flex items-center gap-2">
              <Button className="flex-1 bg-success hover:bg-success/90">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Accept Request
              </Button>
              <Button variant="outline" className="flex-1">
                <XCircle className="w-4 h-4 mr-2" />
                Decline
              </Button>
              <Button variant="ghost" size="sm">
                <MessageSquare className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PastSessionCard({ session }: { session: any }) {
  return (
    <Card className="hover:shadow-lg transition">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar fallback={session.partner.charAt(0)} size="lg" />
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-lg">{session.partner}</h3>
                <p className="text-text-secondary">
                  {session.role === 'teacher' ? 'Learned' : 'Taught'}{' '}
                  <span className="text-primary font-medium">{session.skill}</span>
                </p>
              </div>
              <Badge variant="success">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Completed
              </Badge>
            </div>

            <div className="flex items-center gap-4 text-sm text-text-secondary mb-4">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{session.date}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{session.duration}h session</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-accent font-medium">{session.credits} credits</span>
              </div>
            </div>

            {session.hasReview ? (
              <div className="p-4 bg-background rounded-lg mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= session.rating
                            ? 'fill-warning text-warning'
                            : 'text-border'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium">{session.rating}/5</span>
                </div>
                <p className="text-sm text-text-secondary italic">"{session.review}"</p>
              </div>
            ) : (
              <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg mb-4">
                <p className="text-sm text-warning mb-2">You haven't left a review yet</p>
                <Button size="sm" variant="outline">
                  <Star className="w-4 h-4 mr-2" />
                  Leave Review
                </Button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </Button>
              <Button variant="ghost" size="sm">
                <MessageSquare className="w-4 h-4 mr-2" />
                Message
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ icon: Icon, title, description, action }: any) {
  return (
    <Card>
      <CardContent className="p-12 text-center">
        <Icon className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-text-secondary mb-4">{description}</p>
        {action}
      </CardContent>
    </Card>
  );
}
