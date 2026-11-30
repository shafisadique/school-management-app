
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config({ path: '.env.demo' });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { encryptPassword } = require('./utils/cryptoUtils');

const User = require('./models/user');
const School = require('./models/school');
const AcademicYear = require('./models/academicyear');
const Teacher = require('./models/teacher');
const Student = require('./models/student');
const Class = require('./models/class');

const DEMO = {
  school: {
    name: 'Demo Public School',
    email: 'demo-school@example.com',
    mobileNo: '+919000000001',
    address: {
      street: 'Demo Street',
      city: 'Patna',
      state: 'Bihar',
      country: 'India',
      postalCode: '800001'
    },
    latitude: 25.5941,
    longitude: 85.1376
  },

  academicYear: {
    name: '2026-2027',
    startDate: new Date('2026-04-01'),
    endDate: new Date('2027-03-31')
  },

  admin: {
    name: 'Demo Administrator',
    username: 'demo_admin',
    email: 'demo-admin@example.com',
    password: 'Demo@Admin2026!'
  },

  teacher: {
    name: 'Demo Teacher',
    username: 'demo_teacher',
    email: 'demo-teacher@example.com',
    password: 'Demo@Teacher2026!',
    phone: '9000000002'
  },

  student: {
    name: 'Demo Student',
    username: 'demo_student',
    email: 'demo-student@example.com',
    password: 'Demo@Student2026!'
  }
};

async function seedDemo() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from .env.demo');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from .env.demo');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Connected to:', mongoose.connection.name);

    // 1. Create or find demo school
    let school = await School.findOne({
      name: DEMO.school.name
    });

    if (!school) {
      school = await School.create({
        ...DEMO.school,
        activeAcademicYear: new mongoose.Types.ObjectId()
      });
    }

    console.log('Demo school ready:', school.name);

    // 2. Create or update active academic year
    const academicYear = await AcademicYear.findOneAndUpdate(
      {
        schoolId: school._id,
        name: DEMO.academicYear.name
      },
      {
        $set: {
          startDate: DEMO.academicYear.startDate,
          endDate: DEMO.academicYear.endDate,
          isActive: true
        },
        $setOnInsert: {
          schoolId: school._id,
          name: DEMO.academicYear.name
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    await AcademicYear.updateMany(
      {
        schoolId: school._id,
        _id: { $ne: academicYear._id }
      },
      { $set: { isActive: false } }
    );

    school.activeAcademicYear = academicYear._id;
    await school.save();

    console.log('Active academic year ready:', academicYear.name);

    // 3. Create or update Admin account
    const admin = await User.findOneAndUpdate(
      { username: DEMO.admin.username },
      {
        $set: {
          name: DEMO.admin.name,
          email: DEMO.admin.email,
          password: await bcrypt.hash(DEMO.admin.password, 10),
          role: 'admin',
          schoolId: school._id,
          isDemo: true,
          status: true
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    school.createdBy = admin._id;
    await school.save();

    console.log('Admin account ready');

    // 4. Create or update Teacher account
    const teacherUser = await User.findOneAndUpdate(
      { username: DEMO.teacher.username },
      {
        $set: {
          name: DEMO.teacher.name,
          email: DEMO.teacher.email,
          password: await bcrypt.hash(DEMO.teacher.password, 10),
          role: 'teacher',
          schoolId: school._id,
          isDemo: true,
          status: true
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    // 5. Create or update Teacher profile
    const teacher = await Teacher.findOneAndUpdate(
      { userId: teacherUser._id },
      {
        $set: {
          userId: teacherUser._id,
          name: DEMO.teacher.name,
          email: DEMO.teacher.email,
          phone: DEMO.teacher.phone,
          designation: 'Subject Teacher',
          subjects: ['Mathematics', 'Science'],
          gender: 'Male',
          schoolId: school._id,
          createdBy: admin._id,
          status: true
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    console.log('Teacher account and profile ready');

    // 6. Create or find Class
    const demoClass = await Class.findOneAndUpdate(
      {
        name: 'Class 6',
        schoolId: school._id
      },
      {
        $set: {
          name: 'Class 6',
          sections: ['A'],
          schoolId: school._id,
          createdBy: admin._id,
          attendanceTeacher: teacher._id
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    console.log('Demo class ready:', demoClass.name);

    // 7. Create or update Student account
    const studentUser = await User.findOneAndUpdate(
      { username: DEMO.student.username },
      {
        $set: {
          name: DEMO.student.name,
          email: DEMO.student.email,
          password: encryptPassword(DEMO.student.password),
          role: 'student',
          schoolId: school._id,
          isDemo: true,
          status: true
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    // 8. Create or update Student profile
    const student = await Student.findOneAndUpdate(
      { admissionNo: 'DEMO-STU-001' },
      {
        $set: {
          admissionNo: 'DEMO-STU-001',
          name: DEMO.student.name,
          section: ['A'],
          email: DEMO.student.email,
          dateOfBirth: new Date('2012-05-15'),
          city: 'Patna',
          state: 'Bihar',
          country: 'India',
          address: 'Demo Street',
          classId: demoClass._id,
          gender: 'Male',
          schoolId: school._id,
          academicYearId: academicYear._id,
          rollNo: '01',
          parents: {
            fatherName: 'Demo Parent',
            fatherPhone: '9000000003'
          },
          createdBy: admin._id,
          status: true
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    // 9. Link Student profile to Student user
    studentUser.additionalInfo = {
      ...(studentUser.additionalInfo || {}),
      studentId: student._id
    };

    await studentUser.save();

    console.log('Student account and profile ready');

    console.log('\n========== DEMO SETUP COMPLETE ==========');
    console.log('Database:', mongoose.connection.name);
    console.log('School:', school.name);
    console.log('Academic Year:', academicYear.name);

    console.log('\nDEMO LOGIN CREDENTIALS');
    console.log('Admin:   demo_admin / Demo@Admin2026!');
    console.log('Teacher: demo_teacher / Demo@Teacher2026!');
    console.log('Student: demo_student / Demo@Student2026!');

    console.log('\nAll three accounts have isDemo: true');

  } catch (error) {
    console.error('\nDemo setup failed:', error.message);
    console.error(error.stack);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDemo();
