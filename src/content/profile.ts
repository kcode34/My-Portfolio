import type { ProfileData } from '../types/profile'

export const profile: ProfileData = {
  name: 'Judah Cagasan',
  title: 'Embedded Systems Engineer',
  bio: 'I build embedded systems that bridge hardware and software — from computer-vision-guided mechatronics to competition robotics — grounded in hands-on prototyping and iterative testing rather than one-shot builds.',
  educationInstitution: 'Southern Leyte State University',
  educationDegree: 'BS Computer Engineering',
  skills: [
    { category: 'hardware', name: 'Raspberry Pi' },
    { category: 'hardware', name: 'Arduino' },
    { category: 'hardware', name: 'Sensors & Actuators' },
    { category: 'hardware', name: 'PCB Prototyping' },
    { category: 'software', name: 'Python' },
    { category: 'software', name: 'C / C++' },
    { category: 'software', name: 'OpenCV' },
    { category: 'software', name: 'Embedded C' },
    { category: 'tools', name: 'Git' },
    { category: 'tools', name: 'Fusion 360' },
    { category: 'tools', name: 'Arduino IDE' },
  ],
  // Real URLs pending — flagged here rather than invented, fill in via /admin.
  contactLinks: [
    { type: 'email', label: 'Email', url: '', isPending: true },
    { type: 'linkedin', label: 'LinkedIn', url: '', isPending: true },
    { type: 'github', label: 'GitHub', url: '', isPending: true },
  ],
}
