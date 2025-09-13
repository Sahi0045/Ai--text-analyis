import { supabaseAdmin } from '../lib/supabase'

async function seedDatabase() {
  console.log('🌱 Starting database seeding...')

  try {
    // Create admin user
    console.log('Creating admin user...')
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@localhost'
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'

    const { data: adminAuth, error: adminAuthError } = await supabaseAdmin.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        full_name: 'AR Textbook Admin',
        role: 'admin',
      }
    })

    if (adminAuthError && !adminAuthError.message.includes('already registered')) {
      console.error('Error creating admin user:', adminAuthError)
      throw adminAuthError
    }

    if (adminAuth.user) {
      // Update user profile
      await supabaseAdmin
        .from('users')
        .upsert({
          id: adminAuth.user.id,
          email: adminEmail,
          full_name: 'AR Textbook Admin',
          role: 'admin',
        } as any)
    }

    // Create sample teacher
    console.log('Creating sample teacher...')
    const { data: teacherAuth, error: teacherAuthError } = await supabaseAdmin.auth.admin.createUser({
      email: 'teacher@example.com',
      password: 'teacher123',
      email_confirm: true,
      user_metadata: {
        full_name: 'Jane Smith',
        role: 'teacher',
        school: 'Sample Elementary School',
      }
    })

    if (teacherAuthError && !teacherAuthError.message.includes('already registered')) {
      console.error('Error creating teacher user:', teacherAuthError)
    }

    let teacherId = teacherAuth?.user?.id
    if (!teacherId) {
      // Get existing teacher
      const { data: existingTeacher } = await supabaseAdmin.auth.admin.listUsers()
      teacherId = existingTeacher.users.find(u => u.email === 'teacher@example.com')?.id
    }

    if (teacherId) {
      await supabaseAdmin
        .from('users')
        .upsert({
          id: teacherId,
          email: 'teacher@example.com',
          full_name: 'Jane Smith',
          role: 'teacher',
          school: 'Sample Elementary School',
        } as any)
    }

    // Create sample student
    console.log('Creating sample student...')
    const { data: studentAuth, error: studentAuthError } = await supabaseAdmin.auth.admin.createUser({
      email: 'student@example.com',
      password: 'student123',
      email_confirm: true,
      user_metadata: {
        full_name: 'Alex Johnson',
        role: 'student',
        grade_level: '5th Grade',
        school: 'Sample Elementary School',
      }
    })

    if (studentAuthError && !studentAuthError.message.includes('already registered')) {
      console.error('Error creating student user:', studentAuthError)
    }

    let studentId = studentAuth?.user?.id
    if (!studentId) {
      const { data: existingStudent } = await supabaseAdmin.auth.admin.listUsers()
      studentId = existingStudent.users.find(u => u.email === 'student@example.com')?.id
    }

    if (studentId) {
      await supabaseAdmin
        .from('users')
        .upsert({
          id: studentId,
          email: 'student@example.com',
          full_name: 'Alex Johnson',
          role: 'student',
          grade_level: '5th Grade',
          school: 'Sample Elementary School',
        } as any)
    }

    // Create sample textbooks
    console.log('Creating sample textbooks...')
    const textbooks = [
      {
        title: 'Elementary Science: Plants and Animals',
        subject: 'Science',
        grade_level: '3rd Grade',
        isbn: '978-0123456789',
        description: 'Explore the fascinating world of plants and animals through interactive AR experiences.',
        publisher: 'Educational Publishers Inc.',
        author: 'Dr. Sarah Green',
        total_pages: 120,
        created_by: teacherId,
      },
      {
        title: 'Introduction to Photosynthesis',
        subject: 'Biology',
        grade_level: '5th Grade',
        isbn: '978-0987654321',
        description: 'Learn how plants make their own food using sunlight, water, and carbon dioxide.',
        publisher: 'Science Learning Press',
        author: 'Prof. Michael Brown',
        total_pages: 80,
        created_by: teacherId,
      },
      {
        title: 'Our Solar System',
        subject: 'Astronomy',
        grade_level: '4th Grade',
        isbn: '978-0456789123',
        description: 'Journey through space and discover the planets, moons, and stars.',
        publisher: 'Space Education Co.',
        author: 'Dr. Lisa Star',
        total_pages: 100,
        created_by: teacherId,
      },
    ]

    const { data: createdTextbooks, error: textbookError } = await supabaseAdmin
      .from('textbooks')
      .upsert(textbooks as any, { onConflict: 'title' })
      .select()

    if (textbookError) {
      console.error('Error creating textbooks:', textbookError)
    } else {
      console.log(`Created ${createdTextbooks?.length || 0} textbooks`)
    }

    // Create sample AR content
    if (createdTextbooks && createdTextbooks.length > 0 && studentId) {
      console.log('Creating sample scans and AR content...')
      
      // Create a sample scan
      const { data: sampleScan, error: scanError } = await supabaseAdmin
        .from('scans')
        .insert({
          user_id: studentId,
          textbook_id: (createdTextbooks[1] as any).id, // Photosynthesis textbook
          original_image_url: '/images/sample-photosynthesis-page.jpg',
          extracted_text: 'Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to create oxygen and energy in the form of sugar.',
          page_number: 15,
          scan_quality: 0.92,
          processing_status: 'completed',
        } as any)
        .select()
        .single()

      if (scanError) {
        console.error('Error creating sample scan:', scanError)
      } else {
        // Create AR content for the scan
        const { data: arContent, error: arError } = await supabaseAdmin
          .from('ar_content')
          .insert({
            scan_id: (sampleScan as any).id,
            title: 'Photosynthesis: Nature\'s Solar Panels',
            description: 'Discover how plants convert sunlight into energy through an interactive AR experience.',
            story_narrative: [
              'Welcome to the amazing world of photosynthesis!',
              'Inside every green leaf is a tiny factory working around the clock.',
              'Chloroplasts are like solar panels, capturing sunlight energy.',
              'Water travels up from the roots through special tubes.',
              'Carbon dioxide enters through tiny pores called stomata.',
              'In the chloroplasts, the magic happens - sunlight powers the creation of sugar!',
              'Oxygen is released as a byproduct, giving us fresh air to breathe.',
              'This process feeds the entire food chain on Earth!'
            ],
            key_terms: [
              { term: 'Photosynthesis', definition: 'The process plants use to make food from sunlight' },
              { term: 'Chloroplast', definition: 'The part of plant cells where photosynthesis happens' },
              { term: 'Chlorophyll', definition: 'The green substance that captures sunlight' },
              { term: 'Stomata', definition: 'Tiny pores in leaves that let gases in and out' },
              { term: 'Glucose', definition: 'The sugar that plants make for energy' }
            ],
            ar_model_url: '/models/photosynthesis-plant.glb',
            audio_narration_url: '/audio/photosynthesis-narration.mp3',
            audio_duration: 180,
            thumbnail_url: '/images/photosynthesis-thumbnail.jpg',
            is_published: true,
          } as any)
          .select()
          .single()

        if (arError) {
          console.error('Error creating AR content:', arError)
        } else {
          // Create a quiz for the AR content
          const quizQuestions = [
            {
              id: 'q1',
              question: 'What do plants need to perform photosynthesis?',
              type: 'multiple-choice',
              options: ['Only water', 'Only sunlight', 'Sunlight, water, and carbon dioxide', 'Only carbon dioxide'],
              correctAnswer: 'Sunlight, water, and carbon dioxide',
              explanation: 'Plants need all three: sunlight for energy, water from roots, and carbon dioxide from air.'
            },
            {
              id: 'q2',
              question: 'Tap on the part of the plant that captures sunlight',
              type: 'ar-interaction',
              correctAnswer: 'leaf',
              explanation: 'Leaves contain chlorophyll which captures sunlight for photosynthesis.'
            },
            {
              id: 'q3',
              question: 'What gas do plants release during photosynthesis?',
              type: 'multiple-choice',
              options: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Hydrogen'],
              correctAnswer: 'Oxygen',
              explanation: 'Plants release oxygen as a byproduct of photosynthesis, which we breathe.'
            }
          ]

          const { error: quizError } = await supabaseAdmin
            .from('quizzes')
            .insert({
              ar_content_id: (arContent as any).id,
              title: 'Photosynthesis Quiz',
              description: 'Test your knowledge about how plants make food!',
              questions: quizQuestions,
              total_questions: quizQuestions.length,
              passing_score: 70,
              time_limit: 5,
            } as any)

          if (quizError) {
            console.error('Error creating quiz:', quizError)
          }

          // Create sample progress record
          const { error: progressError } = await supabaseAdmin
            .from('user_progress')
            .insert({
              user_id: studentId,
              textbook_id: (createdTextbooks[1] as any).id,
              ar_content_id: (arContent as any).id,
              progress_percentage: 75,
              time_spent: 450, // 7.5 minutes
              interactions_count: 12,
            } as any)

          if (progressError) {
            console.error('Error creating progress record:', progressError)
          }
        }
      }
    }

    console.log('✅ Database seeding completed successfully!')
    console.log('📚 Sample accounts created:')
    console.log(`   Admin: ${adminEmail} / ${adminPassword}`)
    console.log('   Teacher: teacher@example.com / teacher123')
    console.log('   Student: student@example.com / student123')

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  }
}

// Run the seed function
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('🎉 Seeding process completed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error)
      process.exit(1)
    })
}

export default seedDatabase