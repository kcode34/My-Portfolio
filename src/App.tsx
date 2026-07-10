import { ProjectCard } from './components/ProjectCard'
import type { ProjectCardData } from './types/project'

const demoProjects: ProjectCardData[] = [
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
  },
  {
    slug: 'ragnar',
    title: 'RAGNAR',
    summary: 'Competition robot built for agility trials at ROBO RUMBLE 2024.',
    tags: ['Robotics', 'Competition'],
    awardTitle: 'Agility Master Award — ROBO RUMBLE 2024',
  },
]

function App() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <header className="mb-10">
        <p className="mono text-sm tracking-wide text-graphite">
          §02 · PROJECTS
        </p>
        <h1 className="font-display text-3xl font-semibold text-ink">
          Selected work
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {demoProjects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </div>
    </main>
  )
}

export default App
