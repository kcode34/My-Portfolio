import type { ProjectDetailData } from '../types/project'

export const projects: ProjectDetailData[] = [
  {
    slug: 'smart-coconut-dehusking-machine',
    title: 'Smart Coconut Dehusking Machine',
    summary:
      'Computer-vision-guided dehusking system built to clear a manual processing bottleneck.',
    tags: ['Raspberry Pi 4', 'Arduino Uno', 'Computer Vision', 'Mechatronics'],
    stats: [
      { label: 'Detection Accuracy', value: '94', unit: '%' },
      { label: 'Throughput', value: '211', unit: 'units/hr' },
      { label: 'Cost Reduction', value: '63', unit: '%' },
    ],
    problem:
      'Manual coconut dehusking is slow, labor-intensive, and carries real injury risk from repetitive blade work — a throughput bottleneck for small processing operations that need consistent output without scaling headcount.',
    action:
      'Led development across roughly 30 trials, iterating on a computer-vision detection pipeline on a Raspberry Pi 4 paired with an Arduino Uno-driven mechanical actuation system that positions and executes the dehusking cut.',
    actionTechStack: [
      'Raspberry Pi 4',
      'Arduino Uno',
      'Python',
      'OpenCV',
      'Servo/actuator control',
    ],
    solution:
      'The system reached 94% detection accuracy and 211 coconuts/hour throughput, cutting per-unit processing cost by 63% against the manual baseline.',
    gallery: [],
  },
  {
    slug: 'ragnar',
    title: 'RAGNAR',
    summary: 'Competition robot built for agility trials at ROBO RUMBLE 2024.',
    tags: ['Robotics', 'Competition'],
    awardTitle: 'Agility Master Award — ROBO RUMBLE 2024',
    problem:
      "ROBO RUMBLE's agility course rewards robots that can navigate tight obstacle sequences quickly and reliably under competition time pressure.",
    action:
      "Designed and built RAGNAR's chassis and control system for fast, precise maneuvering, tuning drivetrain response through repeated course runs ahead of the event.",
    actionTechStack: [],
    solution:
      'RAGNAR won the Agility Master Award at ROBO RUMBLE 2024. Detailed performance metrics were not tracked for this competition.',
    gallery: [],
  },
  {
    slug: 'bluetooth-obstacle-avoidance-car',
    title: 'Bluetooth Obstacle-Avoidance Car',
    summary:
      'Dual-mode RC car with Bluetooth control and autonomous obstacle avoidance.',
    tags: ['Arduino', 'Bluetooth', 'Ultrasonic Sensing'],
    problem:
      "A single-mode RC platform can't demonstrate both manual control and autonomous obstacle-avoidance behavior on the same hardware — this project needed to prove both on one chassis.",
    action:
      'Built an Arduino-based car with an HC-05 Bluetooth module for manual driving and ultrasonic sensors for a switchable autonomous avoidance mode.',
    actionTechStack: ['Arduino', 'HC-05 Bluetooth Module', 'Ultrasonic Sensors', 'C++'],
    solution:
      'Delivered a working dual-mode platform; formal performance metrics were not captured for this project.',
    gallery: [],
  },
]
