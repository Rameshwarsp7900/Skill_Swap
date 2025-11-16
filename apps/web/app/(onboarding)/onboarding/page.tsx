'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Sparkles, 
  User, 
  MapPin, 
  Camera, 
  BookOpen, 
  Target,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Welcome', icon: Sparkles },
  { id: 2, title: 'Profile Photo', icon: Camera },
  { id: 3, title: 'Skills Offering', icon: BookOpen },
  { id: 4, title: 'Skills Seeking', icon: Target },
  { id: 5, title: 'Availability', icon: Calendar },
];

export default function OnboardingPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    bio: '',
    profileImage: null as File | null,
    skillsOffering: [] as string[],
    skillsSeeking: [] as string[],
    availability: [] as any[],
  });

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      router.push('/dashboard');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-success text-white'
                          : isActive
                          ? 'bg-primary text-white shadow-lg scale-110'
                          : 'bg-surface border-2 border-border text-text-secondary'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        <Icon className="w-6 h-6" />
                      )}
                    </div>
                    <span className={`text-xs mt-2 hidden md:block ${isActive ? 'font-semibold text-primary' : 'text-text-secondary'}`}>
                      {step.title}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded transition-all ${
                        isCompleted ? 'bg-success' : 'bg-border'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-center text-sm text-text-secondary">
            Step {currentStep} of {STEPS.length}
          </div>
        </div>

        {/* Content Card */}
        <Card className="animate-scale-in">
          <CardContent className="p-8">
            {currentStep === 1 && <WelcomeStep user={user} />}
            {currentStep === 2 && <ProfilePhotoStep formData={formData} setFormData={setFormData} />}
            {currentStep === 3 && <SkillsOfferingStep formData={formData} setFormData={setFormData} />}
            {currentStep === 4 && <SkillsSeekingStep formData={formData} setFormData={setFormData} />}
            {currentStep === 5 && <AvailabilityStep formData={formData} setFormData={setFormData} />}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
              <div>
                {currentStep > 1 && (
                  <Button variant="ghost" onClick={handleBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <Button variant="ghost" onClick={handleSkip}>
                  Skip for now
                </Button>
                <Button onClick={handleNext}>
                  {currentStep === STEPS.length ? 'Complete' : 'Continue'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function WelcomeStep({ user }: { user: any }) {
  return (
    <div className="text-center py-8">
      <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
        <img src="/logo.png" alt="SkillSwap Logo" className="w-20 h-20 object-contain" />
      </div>
      <h1 className="text-4xl font-heading font-bold mb-4">
        Welcome to SkillSwap, {user?.fullName?.split(' ')[0]}! 🎉
      </h1>
      <p className="text-xl text-text-secondary mb-6 max-w-2xl mx-auto">
        Let's set up your profile so you can start exchanging skills with our community.
      </p>
      
      <div className="grid md:grid-cols-3 gap-6 mt-12 text-left">
        <div className="bg-primary/5 rounded-lg p-6">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-semibold mb-2">Share Your Skills</h3>
          <p className="text-sm text-text-secondary">
            Tell us what you can teach others
          </p>
        </div>
        
        <div className="bg-secondary/5 rounded-lg p-6">
          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-6 h-6 text-secondary" />
          </div>
          <h3 className="font-semibold mb-2">Find Teachers</h3>
          <p className="text-sm text-text-secondary">
            Discover people who can teach you
          </p>
        </div>
        
        <div className="bg-accent/5 rounded-lg p-6">
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-accent" />
          </div>
          <h3 className="font-semibold mb-2">Start Learning</h3>
          <p className="text-sm text-text-secondary">
            Exchange knowledge, no money needed
          </p>
        </div>
      </div>

      <div className="mt-8 p-4 bg-accent/10 rounded-lg border border-accent/20">
        <p className="text-sm font-medium text-accent">
          🎁 You have <span className="font-bold">{user?.creditsBalance || 10} credits</span> to start learning!
        </p>
      </div>
    </div>
  );
}

function ProfilePhotoStep({ formData, setFormData }: any) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, profileImage: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-heading font-bold mb-3">Add Your Photo</h2>
        <p className="text-text-secondary">
          A friendly photo helps others connect with you
        </p>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative mb-6">
          <div className="w-40 h-40 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center overflow-hidden border-4 border-surface shadow-lg">
            {preview ? (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-16 h-16 text-text-secondary" />
            )}
          </div>
          <label className="absolute bottom-0 right-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition shadow-lg">
            <Camera className="w-6 h-6" />
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <p className="text-sm text-text-secondary mb-6">
          JPG, PNG or GIF • Max 5MB
        </p>

        <div className="w-full max-w-md">
          <Input
            label="Bio (Optional)"
            placeholder="Tell us a bit about yourself..."
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="mb-4"
          />
          <p className="text-xs text-text-secondary">
            Share your interests, experience, or what you're passionate about
          </p>
        </div>
      </div>
    </div>
  );
}

function SkillsOfferingStep({ formData, setFormData }: any) {
  const popularSkills = [
    'Web Development', 'Graphic Design', 'Photography', 'Guitar',
    'Spanish', 'Cooking', 'Yoga', 'Digital Marketing',
    'Video Editing', 'Data Science', 'Business Strategy', 'French'
  ];

  const toggleSkill = (skill: string) => {
    const current = formData.skillsOffering;
    if (current.includes(skill)) {
      setFormData({ ...formData, skillsOffering: current.filter((s: string) => s !== skill) });
    } else {
      setFormData({ ...formData, skillsOffering: [...current, skill] });
    }
  };

  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-heading font-bold mb-3">What Can You Teach?</h2>
        <p className="text-text-secondary">
          Select at least one skill you'd like to share with others
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center mb-6">
        {popularSkills.map((skill) => {
          const isSelected = formData.skillsOffering.includes(skill);
          return (
            <button
              key={skill}
              onClick={() => toggleSkill(skill)}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                isSelected
                  ? 'bg-primary text-white shadow-md scale-105'
                  : 'bg-surface border-2 border-border hover:border-primary/50 text-text'
              }`}
            >
              {skill}
            </button>
          );
        })}
      </div>

      {formData.skillsOffering.length > 0 && (
        <div className="mt-8 p-6 bg-success/10 rounded-lg border border-success/20 text-center">
          <p className="text-success font-medium">
            ✓ Great! You selected {formData.skillsOffering.length} skill{formData.skillsOffering.length > 1 ? 's' : ''} to teach
          </p>
        </div>
      )}

      <div className="mt-6 text-center">
        <button className="text-primary hover:underline text-sm">
          + Add custom skill
        </button>
      </div>
    </div>
  );
}

function SkillsSeekingStep({ formData, setFormData }: any) {
  const popularSkills = [
    'Web Development', 'Graphic Design', 'Photography', 'Guitar',
    'Spanish', 'Cooking', 'Yoga', 'Digital Marketing',
    'Video Editing', 'Data Science', 'Business Strategy', 'French'
  ];

  const toggleSkill = (skill: string) => {
    const current = formData.skillsSeeking;
    if (current.includes(skill)) {
      setFormData({ ...formData, skillsSeeking: current.filter((s: string) => s !== skill) });
    } else {
      setFormData({ ...formData, skillsSeeking: [...current, skill] });
    }
  };

  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-heading font-bold mb-3">What Do You Want to Learn?</h2>
        <p className="text-text-secondary">
          Select skills you're interested in learning
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center mb-6">
        {popularSkills.map((skill) => {
          const isSelected = formData.skillsSeeking.includes(skill);
          return (
            <button
              key={skill}
              onClick={() => toggleSkill(skill)}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                isSelected
                  ? 'bg-secondary text-white shadow-md scale-105'
                  : 'bg-surface border-2 border-border hover:border-secondary/50 text-text'
              }`}
            >
              {skill}
            </button>
          );
        })}
      </div>

      {formData.skillsSeeking.length > 0 && (
        <div className="mt-8 p-6 bg-secondary/10 rounded-lg border border-secondary/20 text-center">
          <p className="text-secondary font-medium">
            ✓ Awesome! You want to learn {formData.skillsSeeking.length} skill{formData.skillsSeeking.length > 1 ? 's' : ''}
          </p>
        </div>
      )}

      <div className="mt-6 text-center">
        <button className="text-secondary hover:underline text-sm">
          + Add custom skill
        </button>
      </div>
    </div>
  );
}

function AvailabilityStep({ formData, setFormData }: any) {
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlots = ['Morning (6AM-12PM)', 'Afternoon (12PM-6PM)', 'Evening (6PM-10PM)'];

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  return (
    <div className="py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-heading font-bold mb-3">When Are You Available?</h2>
        <p className="text-text-secondary">
          Help others know when you can teach or learn
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h3 className="font-semibold mb-4">Select Days</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {days.map((day) => {
              const isSelected = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`px-4 py-3 rounded-lg font-medium transition-all ${
                    isSelected
                      ? 'bg-accent text-white shadow-md'
                      : 'bg-surface border-2 border-border hover:border-accent/50 text-text'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="font-semibold mb-4">Preferred Time</h3>
          <div className="space-y-3">
            {timeSlots.map((slot) => (
              <label key={slot} className="flex items-center p-4 bg-surface border-2 border-border rounded-lg cursor-pointer hover:border-accent/50 transition">
                <input type="checkbox" className="w-5 h-5 text-accent rounded" />
                <span className="ml-3 font-medium">{slot}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="p-6 bg-accent/10 rounded-lg border border-accent/20">
          <p className="text-sm text-accent">
            💡 Don't worry, you can always update your availability later in settings
          </p>
        </div>
      </div>
    </div>
  );
}
