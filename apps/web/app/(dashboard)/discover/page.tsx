'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  MapPin,
  Star,
  Filter,
  Grid,
  List,
  Map,
  Sparkles,
  BookOpen,
  Target,
  Clock,
  Award,
  MessageSquare,
  Calendar,
  ChevronDown,
  X,
  TrendingUp,
  Users
} from 'lucide-react';

const CATEGORIES = [
  'All',
  'Creative',
  'Technical',
  'Business',
  'Languages',
  'Lifestyle',
  'Academic',
];

const SKILL_LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Expert'];

const SORT_OPTIONS = [
  { value: 'distance', label: 'Nearest First' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'responseTime', label: 'Fastest Response' },
  { value: 'recent', label: 'Most Recent' },
];

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All Levels');
  const [sortBy, setSortBy] = useState('distance');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [radius, setRadius] = useState(25);
  const [minRating, setMinRating] = useState(0);

  // Sample users data
  const users = [
    {
      id: '1',
      name: 'Sarah Johnson',
      image: null,
      location: 'New York, USA',
      distance: 2.5,
      rating: 4.9,
      reviewCount: 28,
      responseTime: '1 hour',
      trustScore: 85,
      verified: true,
      bio: 'Graphic designer passionate about teaching design principles',
      skillsOffering: [
        { name: 'Graphic Design', level: 'Expert', credits: 2 },
        { name: 'Photography', level: 'Intermediate', credits: 1 },
      ],
      skillsSeeking: ['Guitar', 'Spanish'],
      sessionsCompleted: 42,
      joinedDate: '2023-05-15',
    },
    {
      id: '2',
      name: 'Mike Chen',
      image: null,
      location: 'San Francisco, USA',
      distance: 5.2,
      rating: 4.8,
      reviewCount: 35,
      responseTime: '2 hours',
      trustScore: 92,
      verified: true,
      bio: 'Professional guitarist with 10 years of teaching experience',
      skillsOffering: [
        { name: 'Guitar', level: 'Expert', credits: 2 },
        { name: 'Music Theory', level: 'Intermediate', credits: 1 },
      ],
      skillsSeeking: ['Web Development', 'Photography'],
      sessionsCompleted: 58,
      joinedDate: '2023-03-20',
    },
    {
      id: '3',
      name: 'Emma Williams',
      image: null,
      location: 'London, UK',
      distance: 8.7,
      rating: 5.0,
      reviewCount: 45,
      responseTime: '30 min',
      trustScore: 95,
      verified: true,
      bio: 'Full-stack developer and coding instructor',
      skillsOffering: [
        { name: 'Web Development', level: 'Expert', credits: 2 },
        { name: 'Mobile Development', level: 'Expert', credits: 2 },
      ],
      skillsSeeking: ['Spanish', 'Cooking'],
      sessionsCompleted: 67,
      joinedDate: '2023-01-10',
    },
    {
      id: '4',
      name: 'Alex Rodriguez',
      image: null,
      location: 'Barcelona, Spain',
      distance: 12.3,
      rating: 4.7,
      reviewCount: 22,
      responseTime: '3 hours',
      trustScore: 78,
      verified: false,
      bio: 'Native Spanish speaker, love teaching languages',
      skillsOffering: [
        { name: 'Spanish', level: 'Expert', credits: 1 },
        { name: 'Cooking', level: 'Intermediate', credits: 1 },
      ],
      skillsSeeking: ['Digital Marketing', 'Photography'],
      sessionsCompleted: 31,
      joinedDate: '2023-07-05',
    },
  ];

  const filteredUsers = users.filter(user => {
    if (searchQuery && !user.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !user.skillsOffering.some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))) {
      return false;
    }
    if (selectedCategory !== 'All') {
      // In real app, filter by category
    }
    if (minRating > 0 && user.rating < minRating) {
      return false;
    }
    if (user.distance > radius) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Search Header */}
      <div className="bg-gradient-to-br from-primary via-secondary to-accent text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-heading font-bold mb-4">Discover Skills</h1>
          <p className="text-lg opacity-90 mb-8">Find people who can teach you amazing skills</p>
          
          {/* Search Bar */}
          <div className="max-w-3xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input
                type="text"
                placeholder="Search for skills or people..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-lg text-text bg-surface border-2 border-transparent focus:border-primary focus:outline-none shadow-lg"
              />
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-3 mt-6">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  selectedCategory === category
                    ? 'bg-white text-primary shadow-md'
                    : 'bg-white/20 hover:bg-white/30'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6">
        {/* Toolbar */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                  {(minRating > 0 || radius < 50) && (
                    <Badge variant="primary" className="ml-1">
                      {(minRating > 0 ? 1 : 0) + (radius < 50 ? 1 : 0)}
                    </Badge>
                  )}
                </Button>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary hidden md:inline">
                  {filteredUsers.length} users found
                </span>
                <div className="flex items-center gap-1 bg-background rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-text-secondary hover:text-text'}`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary hover:text-text'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('map')}
                    className={`p-2 rounded ${viewMode === 'map' ? 'bg-primary text-white' : 'text-text-secondary hover:text-text'}`}
                  >
                    <Map className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Distance: {radius}km
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="50"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-text-secondary mt-1">
                      <span>1km</span>
                      <span>50km</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Minimum Rating
                    </label>
                    <select
                      value={minRating}
                      onChange={(e) => setMinRating(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="0">All Ratings</option>
                      <option value="4">4+ Stars</option>
                      <option value="4.5">4.5+ Stars</option>
                      <option value="4.8">4.8+ Stars</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Skill Level
                    </label>
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {SKILL_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setRadius(25);
                      setMinRating(0);
                      setSelectedLevel('All Levels');
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {viewMode === 'grid' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>
        )}

        {viewMode === 'list' && (
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <UserListItem key={user.id} user={user} />
            ))}
          </div>
        )}

        {viewMode === 'map' && (
          <Card>
            <CardContent className="p-8 text-center">
              <Map className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Map View</h3>
              <p className="text-text-secondary mb-4">
                Map integration coming soon with Google Maps API
              </p>
              <Button onClick={() => setViewMode('grid')}>
                Switch to Grid View
              </Button>
            </CardContent>
          </Card>
        )}

        {filteredUsers.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Search className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">No users found</h3>
              <p className="text-text-secondary mb-4">
                Try adjusting your filters or search query
              </p>
              <Button onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setRadius(25);
                setMinRating(0);
              }}>
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function UserCard({ user }: { user: any }) {
  return (
    <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <Avatar
            fallback={user.name.charAt(0)}
            size="lg"
            className="flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  {user.name}
                  {user.verified && (
                    <Award className="w-4 h-4 text-accent" title="Verified" />
                  )}
                </h3>
                <div className="flex items-center gap-1 text-sm text-text-secondary">
                  <MapPin className="w-3 h-3" />
                  <span>{user.distance}km away</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-warning text-warning" />
            <span className="font-semibold">{user.rating}</span>
            <span className="text-sm text-text-secondary">({user.reviewCount})</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-text-secondary">
            <Clock className="w-4 h-4" />
            <span>{user.responseTime}</span>
          </div>
        </div>

        {/* Bio */}
        <p className="text-sm text-text-secondary mb-4 line-clamp-2">
          {user.bio}
        </p>

        {/* Skills Offering */}
        <div className="mb-4">
          <div className="text-xs font-medium text-text-secondary mb-2 flex items-center gap-1">
            <BookOpen className="w-3 h-3" />
            Teaching
          </div>
          <div className="flex flex-wrap gap-2">
            {user.skillsOffering.slice(0, 2).map((skill: any, index: number) => (
              <Badge key={index} variant="primary" className="text-xs">
                {skill.name}
              </Badge>
            ))}
            {user.skillsOffering.length > 2 && (
              <Badge variant="default" className="text-xs">
                +{user.skillsOffering.length - 2}
              </Badge>
            )}
          </div>
        </div>

        {/* Skills Seeking */}
        <div className="mb-4">
          <div className="text-xs font-medium text-text-secondary mb-2 flex items-center gap-1">
            <Target className="w-3 h-3" />
            Learning
          </div>
          <div className="flex flex-wrap gap-2">
            {user.skillsSeeking.slice(0, 2).map((skill: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {user.skillsSeeking.length > 2 && (
              <Badge variant="default" className="text-xs">
                +{user.skillsSeeking.length - 2}
              </Badge>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-text-secondary mb-4 pb-4 border-b border-border">
          <div className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            <span>{user.sessionsCompleted} sessions</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{user.trustScore}% trust</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link href={`/profile/${user.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              View Profile
            </Button>
          </Link>
          <Link href={`/sessions/request/${user.id}`} className="flex-1">
            <Button size="sm" className="w-full">
              Request Session
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function UserListItem({ user }: { user: any }) {
  return (
    <Card className="hover:shadow-lg transition">
      <CardContent className="p-6">
        <div className="flex items-start gap-6">
          <Avatar
            fallback={user.name.charAt(0)}
            size="xl"
            className="flex-shrink-0"
          />
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-xl flex items-center gap-2">
                  {user.name}
                  {user.verified && (
                    <Award className="w-5 h-5 text-accent" title="Verified" />
                  )}
                </h3>
                <div className="flex items-center gap-4 text-sm text-text-secondary mt-1">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{user.location} • {user.distance}km</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-warning text-warning" />
                    <span className="font-semibold">{user.rating}</span>
                    <span>({user.reviewCount} reviews)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{user.responseTime}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Link href={`/profile/${user.id}`}>
                  <Button variant="outline" size="sm">
                    View Profile
                  </Button>
                </Link>
                <Link href={`/sessions/request/${user.id}`}>
                  <Button size="sm">
                    Request Session
                  </Button>
                </Link>
              </div>
            </div>

            <p className="text-text-secondary mb-4">{user.bio}</p>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium mb-2 flex items-center gap-1">
                  <BookOpen className="w-4 h-4 text-primary" />
                  Teaching
                </div>
                <div className="flex flex-wrap gap-2">
                  {user.skillsOffering.map((skill: any, index: number) => (
                    <Badge key={index} variant="primary">
                      {skill.name} • {skill.credits} credits/hr
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium mb-2 flex items-center gap-1">
                  <Target className="w-4 h-4 text-secondary" />
                  Learning
                </div>
                <div className="flex flex-wrap gap-2">
                  {user.skillsSeeking.map((skill: string, index: number) => (
                    <Badge key={index} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
