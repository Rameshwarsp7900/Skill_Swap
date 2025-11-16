import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create skills
  const skills = await Promise.all([
    // Creative
    prisma.skill.create({
      data: {
        name: 'Graphic Design',
        slug: 'graphic-design',
        category: 'Creative',
        description: 'Create visual content using design software',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Photography',
        slug: 'photography',
        category: 'Creative',
        description: 'Capture and edit professional photos',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Video Editing',
        slug: 'video-editing',
        category: 'Creative',
        description: 'Edit and produce video content',
        isActive: true,
      },
    }),
    // Technical
    prisma.skill.create({
      data: {
        name: 'Web Development',
        slug: 'web-development',
        category: 'Technical',
        description: 'Build websites and web applications',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Mobile App Development',
        slug: 'mobile-app-development',
        category: 'Technical',
        description: 'Create iOS and Android applications',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Data Science',
        slug: 'data-science',
        category: 'Technical',
        description: 'Analyze data and build ML models',
        isActive: true,
      },
    }),
    // Business
    prisma.skill.create({
      data: {
        name: 'Digital Marketing',
        slug: 'digital-marketing',
        category: 'Business',
        description: 'Market products and services online',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Business Strategy',
        slug: 'business-strategy',
        category: 'Business',
        description: 'Develop business plans and strategies',
        isActive: true,
      },
    }),
    // Languages
    prisma.skill.create({
      data: {
        name: 'Spanish',
        slug: 'spanish',
        category: 'Languages',
        description: 'Learn to speak Spanish fluently',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'French',
        slug: 'french',
        category: 'Languages',
        description: 'Learn to speak French fluently',
        isActive: true,
      },
    }),
    // Lifestyle
    prisma.skill.create({
      data: {
        name: 'Guitar',
        slug: 'guitar',
        category: 'Lifestyle',
        description: 'Learn to play guitar',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Cooking',
        slug: 'cooking',
        category: 'Lifestyle',
        description: 'Learn to cook delicious meals',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Yoga',
        slug: 'yoga',
        category: 'Lifestyle',
        description: 'Practice yoga and meditation',
        isActive: true,
      },
    }),
    // Academic
    prisma.skill.create({
      data: {
        name: 'Mathematics',
        slug: 'mathematics',
        category: 'Academic',
        description: 'Learn math from basics to advanced',
        isActive: true,
      },
    }),
    prisma.skill.create({
      data: {
        name: 'Physics',
        slug: 'physics',
        category: 'Academic',
        description: 'Understand physics concepts',
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${skills.length} skills`);

  // Create sample users
  const passwordHash = await bcrypt.hash('password123', 10);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'sarah@example.com',
        passwordHash,
        fullName: 'Sarah Johnson',
        bio: 'Graphic designer passionate about teaching design principles',
        locationCity: 'New York',
        locationCountry: 'USA',
        lat: 40.7128,
        lng: -74.0060,
        verificationStatus: 'VERIFIED',
        trustScore: 85,
        creditsBalance: 15,
        lifetimeEarned: 25,
        lifetimeSpent: 10,
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike@example.com',
        passwordHash,
        fullName: 'Mike Chen',
        bio: 'Professional guitarist with 10 years of teaching experience',
        locationCity: 'San Francisco',
        locationCountry: 'USA',
        lat: 37.7749,
        lng: -122.4194,
        verificationStatus: 'VERIFIED',
        trustScore: 92,
        creditsBalance: 20,
        lifetimeEarned: 40,
        lifetimeSpent: 20,
      },
    }),
    prisma.user.create({
      data: {
        email: 'emma@example.com',
        passwordHash,
        fullName: 'Emma Williams',
        bio: 'Full-stack developer and coding instructor',
        locationCity: 'London',
        locationCountry: 'UK',
        lat: 51.5074,
        lng: -0.1278,
        verificationStatus: 'VERIFIED',
        trustScore: 88,
        creditsBalance: 12,
        lifetimeEarned: 30,
        lifetimeSpent: 18,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create user skills
  await Promise.all([
    // Sarah's skills
    prisma.userSkill.create({
      data: {
        userId: users[0].id,
        skillId: skills[0].id, // Graphic Design
        skillType: 'OFFERING',
        proficiencyLevel: 'EXPERT',
        yearsExperience: 8,
        hourlyCredits: 2,
        description: 'Specialized in brand identity and UI design',
        isVerified: true,
      },
    }),
    prisma.userSkill.create({
      data: {
        userId: users[0].id,
        skillId: skills[10].id, // Guitar
        skillType: 'SEEKING',
        proficiencyLevel: 'BEGINNER',
        hourlyCredits: 1,
      },
    }),
    // Mike's skills
    prisma.userSkill.create({
      data: {
        userId: users[1].id,
        skillId: skills[10].id, // Guitar
        skillType: 'OFFERING',
        proficiencyLevel: 'EXPERT',
        yearsExperience: 10,
        hourlyCredits: 2,
        description: 'Teaching acoustic and electric guitar',
        isVerified: true,
      },
    }),
    prisma.userSkill.create({
      data: {
        userId: users[1].id,
        skillId: skills[3].id, // Web Development
        skillType: 'SEEKING',
        proficiencyLevel: 'INTERMEDIATE',
        hourlyCredits: 1,
      },
    }),
    // Emma's skills
    prisma.userSkill.create({
      data: {
        userId: users[2].id,
        skillId: skills[3].id, // Web Development
        skillType: 'OFFERING',
        proficiencyLevel: 'EXPERT',
        yearsExperience: 6,
        hourlyCredits: 2,
        description: 'Full-stack development with React and Node.js',
        isVerified: true,
      },
    }),
    prisma.userSkill.create({
      data: {
        userId: users[2].id,
        skillId: skills[8].id, // Spanish
        skillType: 'SEEKING',
        proficiencyLevel: 'BEGINNER',
        hourlyCredits: 1,
      },
    }),
  ]);

  console.log('✅ Created user skills');

  // Create badges
  const badges = await Promise.all([
    prisma.badge.create({
      data: {
        name: 'First Session',
        slug: 'first-session',
        description: 'Completed your first session',
        iconUrl: '/badges/first-session.svg',
        criteria: { type: 'sessions_count', value: 1 },
      },
    }),
    prisma.badge.create({
      data: {
        name: '10 Sessions',
        slug: '10-sessions',
        description: 'Completed 10 sessions',
        iconUrl: '/badges/10-sessions.svg',
        criteria: { type: 'sessions_count', value: 10 },
      },
    }),
    prisma.badge.create({
      data: {
        name: '5-Star Teacher',
        slug: '5-star-teacher',
        description: 'Maintained 5.0 rating with 10+ reviews',
        iconUrl: '/badges/5-star.svg',
        criteria: { type: 'rating', value: 5.0, min_reviews: 10 },
      },
    }),
    prisma.badge.create({
      data: {
        name: 'Verified Expert',
        slug: 'verified-expert',
        description: 'Verified 5+ skills',
        iconUrl: '/badges/verified-expert.svg',
        criteria: { type: 'verified_skills', value: 5 },
      },
    }),
  ]);

  console.log(`✅ Created ${badges.length} badges`);

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
