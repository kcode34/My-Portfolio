import { Link } from 'react-router-dom'
import { useAdminProjectsQuery, useDeleteProjectMutation } from '../../lib/queries/projects'
import { Button } from '../../components/admin/AdminUI'

export function ProjectsList() {
  const { data: projects = [], isLoading } = useAdminProjectsQuery()
  const deleteProject = useDeleteProjectMutation()

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Delete "${title}"? This can't be undone.`)) {
      deleteProject.mutate(id)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-ink">Projects</h1>
        </div>
        <Link to="/admin/projects/new">
          <Button type="button">New project</Button>
        </Link>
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
                <p className="font-display font-semibold text-ink">{project.title}</p>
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
    </div>
  )
}
