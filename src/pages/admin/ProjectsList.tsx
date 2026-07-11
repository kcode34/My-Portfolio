import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdminProjectsQuery, useDeleteProjectMutation } from '../../lib/queries/projects'
import { Button } from '../../components/admin/AdminUI'
import { Modal } from '../../components/Modal'
import type { ProjectCategoryRow } from '../../types/db'
import {
  projectCategories,
  projectCategoryColors,
  projectCategoryDescriptions,
  projectCategoryLabels,
} from '../../lib/projectCategory'

export function ProjectsList() {
  const { data: projects = [], isLoading } = useAdminProjectsQuery()
  const deleteProject = useDeleteProjectMutation()
  const [pickingCategory, setPickingCategory] = useState(false)
  const navigate = useNavigate()

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Delete "${title}"? This can't be undone.`)) {
      deleteProject.mutate(id)
    }
  }

  const startNewProject = (category: ProjectCategoryRow) => {
    setPickingCategory(false)
    navigate('/admin/projects/new', { state: { category } })
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-ink">Projects</h1>
        </div>
        <Button type="button" onClick={() => setPickingCategory(true)}>
          New project
        </Button>
      </div>

      {isLoading ? (
        <p className="mono mt-6 text-sm text-graphite">Loading…</p>
      ) : projects.length === 0 ? (
        <p className="mono mt-6 text-sm text-graphite">
          No projects yet — create one to get started.
        </p>
      ) : (
        <ul className="mt-6 space-y-2">
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-graphite/15 bg-canvas p-4 shadow-[3px_3px_0_rgba(19,27,46,0.05)]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display font-semibold text-ink">{project.title}</p>
                  <span
                    className={`mono rounded border px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${projectCategoryColors[project.category].border} ${projectCategoryColors[project.category].text}`}
                  >
                    {projectCategoryLabels[project.category]}
                  </span>
                </div>
                <p className="mono text-xs text-graphite">
                  {project.slug} ·{' '}
                  <span className={project.is_published ? 'text-signal' : 'text-graphite'}>
                    {project.is_published ? 'Published' : 'Draft'}
                  </span>
                </p>
              </div>
              <div className="mono flex items-center gap-3 text-xs">
                {project.is_published && (
                  <Link
                    to={`/projects/${project.slug}`}
                    target="_blank"
                    className="text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
                  >
                    View live
                  </Link>
                )}
                <Link
                  to={`/admin/projects/${project.id}`}
                  className="text-plane outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(project.id, project.title)}
                  className="text-graphite outline-none hover:text-amber focus-visible:ring-2 focus-visible:ring-plane"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={pickingCategory} onClose={() => setPickingCategory(false)} title="New project">
        <p className="mono mt-3 text-xs uppercase tracking-wide text-graphite">
          What kind of project is this?
        </p>
        <div className="mt-3 grid gap-2">
          {projectCategories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => startNewProject(category)}
              className={`rounded-lg border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plane ${projectCategoryColors[category].border} hover:bg-canvas`}
            >
              <span className={`mono text-xs uppercase tracking-wide ${projectCategoryColors[category].text}`}>
                {projectCategoryLabels[category]}
              </span>
              <p className="mt-1 text-sm text-graphite">{projectCategoryDescriptions[category]}</p>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
