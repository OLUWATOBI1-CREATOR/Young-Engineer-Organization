import { collection, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from './lib/firebase';

export async function syncDefaultCourses() {
  const defaultCourses = [
    {
      id: 'software-dev',
      title: 'Software Development',
      category: 'Software',
      duration: '10 Weeks',
      level: 'Intermediate',
      img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
      description: 'Software development is more than writing code — it’s about building solutions that impact lives. Stay curious, stay determined, and keep improving. The world needs what you can create.',
    },
    {
      id: 'coding-101',
      title: 'Coding Foundations',
      category: 'Software',
      duration: '8 Weeks',
      level: 'Intermediate',
      img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
      description: 'Every line of code you write is a step closer to solving real problems and building something meaningful. Don’t be afraid to start small — greatness in tech begins with consistency. Your future as a creator starts here.',
    },
    {
      id: '3d-design',
      title: '3D Design & Modeling',
      category: 'Design',
      duration: '12 Weeks',
      level: 'Intermediate',
      img: 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?w=800&q=80',
      description: 'Turn imagination into reality. With 3D design and modeling, you’re not just creating visuals — you’re shaping ideas into experiences. Dare to think beyond limits and bring your vision to life.',
    },
    {
      id: 'circuit-sim',
      title: 'Circuit Simulation',
      category: 'Engineering',
      duration: '6 Weeks',
      level: 'Advanced',
      img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
      description: 'Understanding circuits means understanding how the world powers itself. Every simulation you run sharpens your mind and brings you closer to mastering real-world systems. Keep exploring, keep building.',
    },
    {
      id: 'web-dev-pro',
      title: 'Full-Stack Web Dev',
      category: 'Software',
      duration: '16 Weeks',
      level: 'Intermediate',
      img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
      description: 'The web is your platform to build, connect, and innovate from front to back. Master both the design and the logic behind powerful applications. Start now, stay consistent, and create solutions the world can use.',
    }
  ];

  for (const course of defaultCourses) {
    const docRef = doc(collection(db, 'courses'), course.id);
    await setDoc(docRef, {
      ...course,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });
  }
}
